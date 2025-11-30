"""Controller de eventos."""
from sqlalchemy.orm import Session
from typing import Optional
from fastapi import Request
from app.models import Event
from app.schemas.event import EventCreate, EventUpdate, EventResponse, EventList
from app.utils.exceptions import NotFoundError
from app.utils.audit import create_audit_log
from math import ceil


class EventController:
    """Controller para operações com eventos."""
    
    @staticmethod
    def create_event(db: Session, event_data: EventCreate, request: Request, current_user_id: int) -> EventResponse:
        """Cria um novo evento."""
        event = Event(**event_data.dict(), created_by=current_user_id)
        db.add(event)
        db.commit()
        db.refresh(event)
        
        create_audit_log(
            db=db,
            action="event_created",
            resource_type="event",
            resource_id=event.id,
            user_id=current_user_id,
            request=request
        )
        
        return EventResponse.model_validate(event)
    
    @staticmethod
    def get_events(
        db: Session,
        skip: int = 0,
        limit: int = 10,
        condo_id: Optional[int] = None,
        is_active: Optional[bool] = None
    ) -> EventList:
        """Lista eventos com paginação."""
        from app.models import Condo
        
        query = db.query(Event)
        
        if condo_id is not None:
            query = query.filter(Event.condo_id == condo_id)
        
        if is_active is not None:
            query = query.filter(Event.is_active == is_active)
        
        total = query.count()
        events = query.offset(skip).limit(limit).all()
        
        # Enriquecer com informações de condomínio
        items = []
        for e in events:
            event_dict = EventResponse.model_validate(e).model_dump()
            
            # Busca nome do condomínio
            condo = db.query(Condo).filter(Condo.id == e.condo_id).first()
            event_dict["condo_name"] = condo.name if condo else None
            
            items.append(EventResponse.model_validate(event_dict))
        
        return EventList(
            items=items,
            total=total,
            page=skip // limit + 1 if limit > 0 else 1,
            size=limit,
            pages=ceil(total / limit) if limit > 0 else 1
        )
    
    @staticmethod
    def get_event(db: Session, event_id: int) -> EventResponse:
        """Obtém um evento por ID."""
        from app.models import Condo
        
        event = db.query(Event).filter(Event.id == event_id).first()
        if not event:
            raise NotFoundError("Evento não encontrado")
        
        event_dict = EventResponse.model_validate(event).model_dump()
        
        # Busca nome do condomínio
        condo = db.query(Condo).filter(Condo.id == event.condo_id).first()
        event_dict["condo_name"] = condo.name if condo else None
        
        return EventResponse.model_validate(event_dict)
    
    @staticmethod
    def update_event(
        db: Session,
        event_id: int,
        event_data: EventUpdate,
        request: Request,
        current_user_id: int
    ) -> EventResponse:
        """Atualiza um evento."""
        event = db.query(Event).filter(Event.id == event_id).first()
        if not event:
            raise NotFoundError("Evento não encontrado")
        
        old_data = {
            "title": event.title,
            "description": event.description,
            "event_date": event.event_date,
            "event_time": event.event_time,
            "location": event.location,
            "is_active": event.is_active,
        }
        
        # Atualiza campos
        if event_data.title is not None:
            event.title = event_data.title
        if event_data.description is not None:
            event.description = event_data.description
        if event_data.event_date is not None:
            event.event_date = event_data.event_date
        if event_data.event_time is not None:
            event.event_time = event_data.event_time
        if event_data.location is not None:
            event.location = event_data.location
        if event_data.max_participants is not None:
            event.max_participants = event_data.max_participants
        if event_data.is_active is not None:
            event.is_active = event_data.is_active
        
        db.commit()
        db.refresh(event)
        
        # Cria log de auditoria
        details = {}
        for field, old_value in old_data.items():
            new_value = getattr(event, field)
            if old_value != new_value:
                details[field] = {"old": str(old_value) if old_value else None, "new": str(new_value) if new_value else None}
        
        create_audit_log(
            db=db,
            action="event_updated",
            resource_type="event",
            resource_id=event.id,
            user_id=current_user_id,
            request=request,
            details=details if details else None
        )
        
        return EventController.get_event(db, event_id)




