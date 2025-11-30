"""Controller de atas."""
from sqlalchemy.orm import Session
from typing import Optional
from fastapi import Request
from app.models import Minutes, MinutesHistory, Meeting
from app.schemas.minutes import MinutesCreate, MinutesUpdate, MinutesResponse, MinutesHistoryResponse, MinutesList
from app.services.pdf_service import PDFService
from app.services.email_service import EmailService
from app.models.email_config import EmailConfig
from app.utils.exceptions import NotFoundError
from app.utils.audit import create_audit_log
from math import ceil
import json
from datetime import datetime


class MinutesController:
    """Controller para operações com atas."""
    
    @staticmethod
    def create_minutes(db: Session, minutes_data: MinutesCreate, request: Request, current_user_id: int) -> MinutesResponse:
        """Cria uma nova ata."""
        # Verifica se reunião existe
        meeting = db.query(Meeting).filter(Meeting.id == minutes_data.meeting_id).first()
        if not meeting:
            raise NotFoundError("Reunião não encontrada")
        
        minutes_dict = minutes_data.dict()
        attachments = minutes_dict.pop("attachments", None)
        
        minutes = Minutes(**minutes_dict, created_by=current_user_id)
        if attachments:
            import json
            minutes.attachments = json.dumps(attachments)
        
        db.add(minutes)
        db.commit()
        db.refresh(minutes)
        
        # Cria histórico
        history = MinutesHistory(
            minutes_id=minutes.id,
            action="created",
            changed_by=current_user_id
        )
        db.add(history)
        db.commit()
        
        create_audit_log(
            db=db,
            action="minutes_created",
            resource_type="minutes",
            resource_id=minutes.id,
            user_id=current_user_id,
            request=request
        )
        
        return MinutesController.get_minutes_by_id(db, minutes.id)
    
    @staticmethod
    def generate_pdf(db: Session, minutes_id: int, request: Request, current_user_id: int) -> dict:
        """Gera PDF da ata."""
        minutes = db.query(Minutes).filter(Minutes.id == minutes_id).first()
        if not minutes:
            raise NotFoundError("Ata não encontrada")
        
        meeting = db.query(Meeting).filter(Meeting.id == minutes.meeting_id).first()
        if not meeting:
            raise NotFoundError("Reunião não encontrada")
        
        # Gera PDF
        pdf_path = PDFService.get_pdf_path(meeting.condo_id, meeting.id)
        success = PDFService.generate_minutes_pdf(
            meeting.title,
            str(meeting.meeting_date),
            minutes.content,
            pdf_path
        )
        
        if success:
            minutes.pdf_path = pdf_path
            db.commit()
            
            # Cria histórico
            history = MinutesHistory(
                minutes_id=minutes.id,
                action="pdf_generated",
                changed_by=current_user_id
            )
            db.add(history)
            db.commit()
            
            create_audit_log(
                db=db,
                action="minutes_pdf_generated",
                resource_type="minutes",
                resource_id=minutes.id,
                user_id=current_user_id,
                request=request
            )
        
        return {"success": success, "pdf_path": pdf_path if success else None}
    
    @staticmethod
    async def send_email(db: Session, minutes_id: int, request: Request, current_user_id: int) -> dict:
        """Envia ata por e-mail."""
        minutes = db.query(Minutes).filter(Minutes.id == minutes_id).first()
        if not minutes:
            raise NotFoundError("Ata não encontrada")
        
        meeting = db.query(Meeting).filter(Meeting.id == minutes.meeting_id).first()
        if not meeting:
            raise NotFoundError("Reunião não encontrada")
        
        # Busca configuração de e-mail
        email_config = db.query(EmailConfig).filter(EmailConfig.condo_id == meeting.condo_id).first()
        if not email_config:
            return {"success": False, "message": "Configuração de e-mail não encontrada"}
        
        # Renderiza template
        template = EmailService.get_minutes_email_template()
        html_content = EmailService.render_template(template, {
            "meeting_title": meeting.title,
            "meeting_date": str(meeting.meeting_date),
            "content": minutes.content,
            "pdf_path": minutes.pdf_path
        })
        
        # TODO: Obter lista de e-mails dos usuários do condomínio
        # Por enquanto, retorna sucesso simulado
        to_emails = []  # Implementar busca de e-mails
        
        if to_emails:
            success = await EmailService.send_email(
                email_config,
                to_emails,
                f"Ata da Reunião: {meeting.title}",
                html_content
            )
            
            if success:
                # Marca como enviada
                minutes.email_sent = True
                minutes.email_sent_at = datetime.now()
                db.commit()
                
                # Cria histórico
                history = MinutesHistory(
                    minutes_id=minutes.id,
                    action="email_sent",
                    changed_by=current_user_id,
                    details=json.dumps({"recipients": to_emails})
                )
                db.add(history)
                db.commit()
                
                create_audit_log(
                    db=db,
                    action="minutes_email_sent",
                    resource_type="minutes",
                    resource_id=minutes.id,
                    user_id=current_user_id,
                    request=request
                )
            
            return {"success": success, "recipients": to_emails if success else []}
        
        return {"success": False, "message": "Nenhum e-mail para enviar"}
    
    @staticmethod
    def update_minutes(
        db: Session,
        minutes_id: int,
        minutes_data: MinutesUpdate,
        request: Request,
        current_user_id: int
    ) -> MinutesResponse:
        """Atualiza uma ata."""
        minutes = db.query(Minutes).filter(Minutes.id == minutes_id).first()
        if not minutes:
            raise NotFoundError("Ata não encontrada")
        
        old_data = {
            "title": minutes.title,
            "content": minutes.content,
            "status": minutes.status,
            "is_final": minutes.is_final,
        }
        
        update_data = minutes_data.dict(exclude_unset=True)
        attachments = update_data.pop("attachments", None)
        
        # Detecta mudanças
        changes = {}
        for key, value in update_data.items():
            old_value = getattr(minutes, key, None)
            if old_value != value:
                changes[key] = {"old": str(old_value) if old_value else None, "new": str(value) if value else None}
                setattr(minutes, key, value)
        
        # Verifica mudança de conteúdo (texto da ata)
        if "content" in update_data and minutes.content != update_data["content"]:
            changes["content"] = {
                "old": minutes.content[:100] + "..." if len(minutes.content) > 100 else minutes.content,
                "new": update_data["content"][:100] + "..." if len(update_data["content"]) > 100 else update_data["content"]
            }
            minutes.content = update_data["content"]
            minutes.version += 1  # Incrementa versão quando conteúdo muda
        
        # Verifica mudança de anexos
        if attachments is not None:
            import json
            old_attachments = json.loads(minutes.attachments) if minutes.attachments else []
            if old_attachments != attachments:
                changes["attachments"] = {
                    "old": json.dumps(old_attachments),
                    "new": json.dumps(attachments)
                }
                minutes.attachments = json.dumps(attachments)
        
        db.commit()
        db.refresh(minutes)
        
        # Cria histórico para cada mudança
        for field_name, change_data in changes.items():
            history = MinutesHistory(
                minutes_id=minutes.id,
                action="content_updated" if field_name == "content" else "updated",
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
            action="minutes_updated",
            resource_type="minutes",
            resource_id=minutes.id,
            user_id=current_user_id,
            request=request,
            details=changes if changes else None
        )
        
        return MinutesController.get_minutes_by_id(db, minutes_id)
    
    @staticmethod
    def get_minutes_history(db: Session, minutes_id: int) -> list[MinutesHistoryResponse]:
        """Obtém histórico de uma ata."""
        minutes = db.query(Minutes).filter(Minutes.id == minutes_id).first()
        if not minutes:
            raise NotFoundError("Ata não encontrada")
        
        history = db.query(MinutesHistory).filter(
            MinutesHistory.minutes_id == minutes_id
        ).order_by(MinutesHistory.created_at.desc()).all()
        
        # Formata histórico
        result = []
        for h in history:
            history_dict = MinutesHistoryResponse.model_validate(h).model_dump()
            
            # Parse dos detalhes
            if h.details:
                try:
                    details_json = json.loads(h.details)
                    history_dict["field_name"] = details_json.get("field_name")
                    history_dict["old_value"] = details_json.get("old_value")
                    history_dict["new_value"] = details_json.get("new_value")
                except:
                    pass
            
            result.append(MinutesHistoryResponse.model_validate(history_dict))
        
        return result
    
    @staticmethod
    def get_minutes_by_id(db: Session, minutes_id: int) -> MinutesResponse:
        """Obtém uma ata por ID."""
        minutes = db.query(Minutes).filter(Minutes.id == minutes_id).first()
        if not minutes:
            raise NotFoundError("Ata não encontrada")
        
        meeting = db.query(Meeting).filter(Meeting.id == minutes.meeting_id).first()
        
        minutes_dict = MinutesResponse.model_validate(minutes).model_dump()
        minutes_dict["meeting_title"] = meeting.title if meeting else None
        minutes_dict["meeting_date"] = meeting.meeting_date if meeting else None
        
        # Parse attachments
        if minutes.attachments:
            try:
                import json
                minutes_dict["attachments"] = json.loads(minutes.attachments)
            except:
                minutes_dict["attachments"] = []
        else:
            minutes_dict["attachments"] = []
        
        return MinutesResponse.model_validate(minutes_dict)
    
    @staticmethod
    def get_minutes(
        db: Session,
        skip: int = 0,
        limit: int = 10,
        meeting_id: Optional[int] = None
    ) -> MinutesList:
        """Lista atas com paginação."""
        query = db.query(Minutes)
        
        if meeting_id is not None:
            query = query.filter(Minutes.meeting_id == meeting_id)
        
        total = query.count()
        minutes_list = query.offset(skip).limit(limit).all()
        
        # Enriquecer com informações
        items = []
        for m in minutes_list:
            meeting = db.query(Meeting).filter(Meeting.id == m.meeting_id).first()
            
            minutes_dict = MinutesResponse.model_validate(m).model_dump()
            minutes_dict["meeting_title"] = meeting.title if meeting else None
            minutes_dict["meeting_date"] = meeting.meeting_date if meeting else None
            
            # Parse attachments
            if m.attachments:
                try:
                    import json
                    minutes_dict["attachments"] = json.loads(m.attachments)
                except:
                    minutes_dict["attachments"] = []
            else:
                minutes_dict["attachments"] = []
            
            items.append(MinutesResponse.model_validate(minutes_dict))
        
        return MinutesList(
            items=items,
            total=total,
            page=skip // limit + 1 if limit > 0 else 1,
            size=limit,
            pages=ceil(total / limit) if limit > 0 else 1
        )



