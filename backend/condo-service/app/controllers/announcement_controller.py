"""Controller de avisos."""
from sqlalchemy.orm import Session
from typing import Optional
from fastapi import Request
from app.models import Announcement, AnnouncementHistory, AnnouncementBoard, Condo
from app.schemas.announcement import AnnouncementCreate, AnnouncementUpdate, AnnouncementResponse, AnnouncementList, AnnouncementHistoryResponse, AnnouncementBoardResponse
from app.utils.exceptions import NotFoundError
from app.utils.audit import create_audit_log
from math import ceil
from datetime import datetime, timezone
import json


class AnnouncementController:
    """Controller para operações com avisos."""
    
    @staticmethod
    def create_announcement(db: Session, announcement_data: AnnouncementCreate, request: Request, current_user_id: int) -> AnnouncementResponse:
        """Cria um novo aviso."""
        announcement = Announcement(**announcement_data.dict(), created_by=current_user_id)
        db.add(announcement)
        db.commit()
        db.refresh(announcement)
        
        # Cria histórico
        history = AnnouncementHistory(
            announcement_id=announcement.id,
            action="created",
            changed_by=current_user_id
        )
        db.add(history)
        db.commit()
        
        create_audit_log(
            db=db,
            action="announcement_created",
            resource_type="announcement",
            resource_id=announcement.id,
            user_id=current_user_id,
            request=request
        )
        
        return AnnouncementController.get_announcement(db, announcement.id)
    
    @staticmethod
    def publish_announcement(db: Session, announcement_id: int, request: Request, current_user_id: int) -> AnnouncementResponse:
        """Publica um aviso e adiciona ao quadro."""
        announcement = db.query(Announcement).filter(Announcement.id == announcement_id).first()
        if not announcement:
            raise NotFoundError("Aviso não encontrado")
        
        old_published = announcement.is_published
        announcement.is_published = True
        announcement.publish_date = datetime.now(timezone.utc)
        db.commit()
        
        # Adiciona ao quadro de avisos se ainda não estiver
        existing_board = db.query(AnnouncementBoard).filter(AnnouncementBoard.announcement_id == announcement.id).first()
        if not existing_board:
            board = AnnouncementBoard(
                announcement_id=announcement.id,
                display_order=0
            )
            db.add(board)
            db.commit()
        
        # Cria histórico
        history = AnnouncementHistory(
            announcement_id=announcement.id,
            action="published",
            changed_by=current_user_id,
            details=json.dumps({
                "field_name": "is_published",
                "old_value": str(old_published),
                "new_value": "True",
                "publish_date": str(announcement.publish_date)
            })
        )
        db.add(history)
        db.commit()
        
        create_audit_log(
            db=db,
            action="announcement_published",
            resource_type="announcement",
            resource_id=announcement.id,
            user_id=current_user_id,
            request=request
        )
        
        return AnnouncementController.get_announcement(db, announcement_id)
    
    @staticmethod
    def get_announcement_board(db: Session, condo_id: int) -> list[AnnouncementBoardResponse]:
        """Obtém quadro de avisos do condomínio."""
        from datetime import datetime, timezone
        
        board_items = db.query(AnnouncementBoard).join(Announcement).filter(
            Announcement.condo_id == condo_id,
            Announcement.is_published == True
        ).order_by(AnnouncementBoard.display_order).all()
        
        # Filtra avisos expirados
        result = []
        for item in board_items:
            announcement = item.announcement
            # Verifica se não está expirado
            if announcement.expiry_date:
                expiry = announcement.expiry_date
                if expiry.tzinfo is None:
                    expiry = expiry.replace(tzinfo=timezone.utc)
                if expiry < datetime.now(timezone.utc):
                    continue  # Pula avisos expirados
            
            # Enriquecer com informações do anúncio
            board_dict = AnnouncementBoardResponse.model_validate(item).model_dump()
            announcement_dict = AnnouncementResponse.model_validate(announcement).model_dump()
            board_dict["announcement"] = announcement_dict
            result.append(AnnouncementBoardResponse.model_validate(board_dict))
        
        return result
    
    @staticmethod
    def get_announcement(db: Session, announcement_id: int) -> AnnouncementResponse:
        """Obtém um aviso por ID."""
        announcement = db.query(Announcement).filter(Announcement.id == announcement_id).first()
        if not announcement:
            raise NotFoundError("Aviso não encontrado")
        
        condo = db.query(Condo).filter(Condo.id == announcement.condo_id).first()
        
        # Calcula status
        status = "draft"
        if announcement.is_published:
            if announcement.expiry_date:
                expiry = announcement.expiry_date
                if expiry.tzinfo is None:
                    expiry = expiry.replace(tzinfo=timezone.utc)
                if expiry < datetime.now(timezone.utc):
                    status = "expired"
                else:
                    status = "published"
            else:
                status = "published"
        
        announcement_dict = AnnouncementResponse.model_validate(announcement).model_dump()
        announcement_dict["condo_name"] = condo.name if condo else None
        announcement_dict["status"] = status
        
        return AnnouncementResponse.model_validate(announcement_dict)
    
    @staticmethod
    def get_announcements(
        db: Session,
        skip: int = 0,
        limit: int = 10,
        condo_id: Optional[int] = None,
        is_published: Optional[bool] = None
    ) -> AnnouncementList:
        """Lista avisos com paginação."""
        query = db.query(Announcement)
        
        if condo_id is not None:
            query = query.filter(Announcement.condo_id == condo_id)
        
        if is_published is not None:
            query = query.filter(Announcement.is_published == is_published)
        
        total = query.count()
        announcements = query.offset(skip).limit(limit).all()
        
        # Enriquecer com informações
        items = []
        for a in announcements:
            condo = db.query(Condo).filter(Condo.id == a.condo_id).first()
            
            # Calcula status
            status = "draft"
            if a.is_published:
                if a.expiry_date:
                    expiry = a.expiry_date
                    if expiry.tzinfo is None:
                        expiry = expiry.replace(tzinfo=timezone.utc)
                    if expiry < datetime.now(timezone.utc):
                        status = "expired"
                    else:
                        status = "published"
                else:
                    status = "published"
            
            announcement_dict = AnnouncementResponse.model_validate(a).model_dump()
            announcement_dict["condo_name"] = condo.name if condo else None
            announcement_dict["status"] = status
            
            items.append(AnnouncementResponse.model_validate(announcement_dict))
        
        return AnnouncementList(
            items=items,
            total=total,
            page=skip // limit + 1 if limit > 0 else 1,
            size=limit,
            pages=ceil(total / limit) if limit > 0 else 1
        )
    
    @staticmethod
    def update_announcement(
        db: Session,
        announcement_id: int,
        announcement_data: AnnouncementUpdate,
        request: Request,
        current_user_id: int
    ) -> AnnouncementResponse:
        """Atualiza um aviso."""
        announcement = db.query(Announcement).filter(Announcement.id == announcement_id).first()
        if not announcement:
            raise NotFoundError("Aviso não encontrado")
        
        old_data = {
            "title": announcement.title,
            "content": announcement.content,
            "priority": announcement.priority,
            "target_audience": announcement.target_audience,
            "publish_date": announcement.publish_date,
            "expiry_date": announcement.expiry_date,
            "is_published": announcement.is_published,
        }
        
        update_data = announcement_data.dict(exclude_unset=True)
        
        # Detecta mudanças
        changes = {}
        for key, value in update_data.items():
            old_value = getattr(announcement, key, None)
            if old_value != value:
                changes[key] = {"old": str(old_value) if old_value else None, "new": str(value) if value else None}
                setattr(announcement, key, value)
        
        db.commit()
        db.refresh(announcement)
        
        # Cria histórico para cada mudança
        for field_name, change_data in changes.items():
            history = AnnouncementHistory(
                announcement_id=announcement.id,
                action="updated" if field_name != "is_published" else ("published" if change_data["new"] == "True" else "unpublished"),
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
            action="announcement_updated",
            resource_type="announcement",
            resource_id=announcement.id,
            user_id=current_user_id,
            request=request,
            details=changes if changes else None
        )
        
        return AnnouncementController.get_announcement(db, announcement_id)
    
    @staticmethod
    def get_announcement_history(db: Session, announcement_id: int) -> list[AnnouncementHistoryResponse]:
        """Obtém histórico de um aviso."""
        announcement = db.query(Announcement).filter(Announcement.id == announcement_id).first()
        if not announcement:
            raise NotFoundError("Aviso não encontrado")
        
        history = db.query(AnnouncementHistory).filter(
            AnnouncementHistory.announcement_id == announcement_id
        ).order_by(AnnouncementHistory.created_at.desc()).all()
        
        # Formata histórico
        result = []
        for h in history:
            history_dict = AnnouncementHistoryResponse.model_validate(h).model_dump()
            
            # Parse dos detalhes
            if h.details:
                try:
                    details_json = json.loads(h.details)
                    history_dict["field_name"] = details_json.get("field_name")
                    history_dict["old_value"] = details_json.get("old_value")
                    history_dict["new_value"] = details_json.get("new_value")
                except:
                    pass
            
            result.append(AnnouncementHistoryResponse.model_validate(history_dict))
        
        return result




