"""Controller de reuniões."""
from sqlalchemy.orm import Session
from typing import Optional
from fastapi import Request
from app.models import Meeting, MeetingHistory, Minutes, Condo
from app.models.email_config import EmailConfig
from app.schemas.meeting import MeetingCreate, MeetingUpdate, MeetingResponse, MeetingList, MeetingHistoryResponse
from app.services.email_service import EmailService
from app.services.pdf_service import PDFService
from app.utils.exceptions import NotFoundError
from app.utils.audit import create_audit_log
from math import ceil
import json


class MeetingController:
    """Controller para operações com reuniões."""
    
    @staticmethod
    def create_meeting(db: Session, meeting_data: MeetingCreate, request: Request, current_user_id: int) -> MeetingResponse:
        """Cria uma nova reunião."""
        meeting_dict = meeting_data.dict()
        participants = meeting_dict.pop("participants", None)
        
        meeting = Meeting(**meeting_dict, created_by=current_user_id)
        if participants:
            meeting.participants = participants
        
        db.add(meeting)
        db.commit()
        db.refresh(meeting)
        
        # Cria histórico
        history = MeetingHistory(
            meeting_id=meeting.id,
            action="created",
            changed_by=current_user_id,
            details=json.dumps({"participants": participants} if participants else {})
        )
        db.add(history)
        db.commit()
        
        create_audit_log(
            db=db,
            action="meeting_created",
            resource_type="meeting",
            resource_id=meeting.id,
            user_id=current_user_id,
            request=request
        )
        
        return MeetingController.get_meeting(db, meeting.id)
    
    @staticmethod
    def get_meeting(db: Session, meeting_id: int) -> MeetingResponse:
        """Obtém uma reunião por ID."""
        meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
        if not meeting:
            raise NotFoundError("Reunião não encontrada")
        
        # Verifica se tem ata
        minutes = db.query(Minutes).filter(Minutes.meeting_id == meeting_id).first()
        has_minutes = minutes is not None
        
        # Busca nome do condomínio
        condo = db.query(Condo).filter(Condo.id == meeting.condo_id).first()
        
        meeting_dict = MeetingResponse.model_validate(meeting).model_dump()
        meeting_dict["has_minutes"] = has_minutes
        meeting_dict["condo_name"] = condo.name if condo else None
        
        return MeetingResponse.model_validate(meeting_dict)
    
    @staticmethod
    def get_meetings(
        db: Session,
        skip: int = 0,
        limit: int = 10,
        condo_id: Optional[int] = None,
        status: Optional[str] = None
    ) -> MeetingList:
        """Lista reuniões com paginação."""
        query = db.query(Meeting)
        
        if condo_id is not None:
            query = query.filter(Meeting.condo_id == condo_id)
        
        if status:
            query = query.filter(Meeting.status == status)
        
        total = query.count()
        meetings = query.offset(skip).limit(limit).all()
        
        # Enriquecer com informações
        items = []
        for m in meetings:
            # Verifica se tem ata
            minutes = db.query(Minutes).filter(Minutes.meeting_id == m.id).first()
            has_minutes = minutes is not None
            
            # Busca nome do condomínio
            condo = db.query(Condo).filter(Condo.id == m.condo_id).first()
            
            meeting_dict = MeetingResponse.model_validate(m).model_dump()
            meeting_dict["has_minutes"] = has_minutes
            meeting_dict["condo_name"] = condo.name if condo else None
            
            items.append(MeetingResponse.model_validate(meeting_dict))
        
        return MeetingList(
            items=items,
            total=total,
            page=skip // limit + 1 if limit > 0 else 1,
            size=limit,
            pages=ceil(total / limit) if limit > 0 else 1
        )
    
    @staticmethod
    def update_meeting(
        db: Session,
        meeting_id: int,
        meeting_data: MeetingUpdate,
        request: Request,
        current_user_id: int
    ) -> MeetingResponse:
        """Atualiza uma reunião."""
        meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
        if not meeting:
            raise NotFoundError("Reunião não encontrada")
        
        old_data = {
            "title": meeting.title,
            "description": meeting.description,
            "agenda": meeting.agenda,
            "meeting_date": str(meeting.meeting_date),
            "meeting_time": str(meeting.meeting_time),
            "location": meeting.location,
            "status": meeting.status,
            "participants": meeting.participants,
        }
        
        update_data = meeting_data.dict(exclude_unset=True)
        participants = update_data.pop("participants", None)
        
        # Detecta mudanças
        changes = {}
        for key, value in update_data.items():
            old_value = getattr(meeting, key, None)
            if old_value != value:
                changes[key] = {"old": str(old_value) if old_value else None, "new": str(value) if value else None}
                setattr(meeting, key, value)
        
        # Verifica mudança de participantes
        if participants is not None and meeting.participants != participants:
            changes["participants"] = {
                "old": json.dumps(meeting.participants) if meeting.participants else None,
                "new": json.dumps(participants) if participants else None
            }
            meeting.participants = participants
        
        db.commit()
        db.refresh(meeting)
        
        # Cria histórico para cada mudança
        for field_name, change_data in changes.items():
            history = MeetingHistory(
                meeting_id=meeting.id,
                action="updated" if field_name != "participants" else "participants_changed",
                changed_by=current_user_id,
                details=json.dumps({
                    "field_name": field_name,
                    "old_value": change_data["old"],
                    "new_value": change_data["new"]
                })
            )
            db.add(history)
        
        db.commit()
        
        create_audit_log(
            db=db,
            action="meeting_updated",
            resource_type="meeting",
            resource_id=meeting.id,
            user_id=current_user_id,
            request=request,
            details=changes if changes else None
        )
        
        return MeetingController.get_meeting(db, meeting_id)
    
    @staticmethod
    def get_meeting_history(db: Session, meeting_id: int) -> list[MeetingHistoryResponse]:
        """Obtém histórico de uma reunião."""
        meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
        if not meeting:
            raise NotFoundError("Reunião não encontrada")
        
        history = db.query(MeetingHistory).filter(
            MeetingHistory.meeting_id == meeting_id
        ).order_by(MeetingHistory.created_at.desc()).all()
        
        # Formata histórico
        result = []
        for h in history:
            history_dict = MeetingHistoryResponse.model_validate(h).model_dump()
            
            # Parse dos detalhes
            if h.details:
                try:
                    details_json = json.loads(h.details)
                    history_dict["field_name"] = details_json.get("field_name")
                    history_dict["old_value"] = details_json.get("old_value")
                    history_dict["new_value"] = details_json.get("new_value")
                except:
                    pass
            
            result.append(MeetingHistoryResponse.model_validate(history_dict))
        
        return result
    
    @staticmethod
    async def send_email(db: Session, meeting_id: int, request: Request, current_user_id: int) -> dict:
        """Envia convite de reunião por e-mail."""
        meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
        if not meeting:
            raise NotFoundError("Reunião não encontrada")
        
        # Obtém configuração de email do condomínio
        email_config = db.query(EmailConfig).filter(EmailConfig.condo_id == meeting.condo_id).first()
        if not email_config:
            return {"success": False, "message": "Configuração de e-mail não encontrada para o condomínio"}
        
        # Gera conteúdo HTML do email usando template
        template = EmailService.get_meeting_email_template()
        context = {
            "title": meeting.title,
            "meeting_date": str(meeting.meeting_date),
            "meeting_time": str(meeting.meeting_time),
            "location": meeting.location or "A definir",
            "description": meeting.description or "Sem descrição",
            "agenda": meeting.agenda or "Sem pauta"
        }
        html_content = EmailService.render_template(template, context)
        
        # Obtém lista de e-mails dos participantes ou usuários do condomínio
        to_emails = []
        if meeting.participants:
            # TODO: Buscar e-mails dos participantes via login-service
            # Por enquanto, retorna sucesso simulado
            to_emails = ["participant@example.com"]  # Placeholder
        
        if not to_emails:
            # Se não houver participantes específicos, busca usuários do condomínio
            # TODO: Implementar busca via login-service
            to_emails = ["condo@example.com"]  # Placeholder
        
        if to_emails:
            success = await EmailService.send_email(
                email_config,
                to_emails,
                f"Convite para Reunião: {meeting.title}",
                html_content
            )
            
            if success:
                # Cria histórico
                history = MeetingHistory(
                    meeting_id=meeting.id,
                    action="email_sent",
                    changed_by=current_user_id,
                    details=json.dumps({"recipients": to_emails})
                )
                db.add(history)
                db.commit()
                
                create_audit_log(
                    db=db,
                    action="meeting_email_sent",
                    resource_type="meeting",
                    resource_id=meeting.id,
                    user_id=current_user_id,
                    request=request
                )
            
            return {"success": success, "recipients": to_emails}
        
        return {"success": False, "message": "Nenhum e-mail para enviar"}
    
    @staticmethod
    def generate_pdf(db: Session, meeting_id: int, request: Request, current_user_id: int) -> dict:
        """Gera PDF da reunião."""
        meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
        if not meeting:
            raise NotFoundError("Reunião não encontrada")
        
        # Gera PDF
        pdf_path = PDFService.get_meeting_pdf_path(meeting.condo_id, meeting.id)
        success = PDFService.generate_meeting_pdf(
            meeting.title,
            str(meeting.meeting_date),
            str(meeting.meeting_time),
            meeting.location,
            meeting.description,
            meeting.agenda,
            meeting.participants if meeting.participants else None,
            pdf_path
        )
        
        if success:
            meeting.pdf_path = pdf_path
            db.commit()
            
            # Cria histórico
            history = MeetingHistory(
                meeting_id=meeting.id,
                action="pdf_generated",
                changed_by=current_user_id,
                details=json.dumps({"pdf_path": pdf_path})
            )
            db.add(history)
            db.commit()
            
            create_audit_log(
                db=db,
                action="meeting_pdf_generated",
                resource_type="meeting",
                resource_id=meeting.id,
                user_id=current_user_id,
                request=request
            )
        
        return {"success": success, "pdf_path": pdf_path if success else None}



