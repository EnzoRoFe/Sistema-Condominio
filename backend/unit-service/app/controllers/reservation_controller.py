"""Controller de reservas."""
from sqlalchemy.orm import Session
from typing import Optional
from fastapi import Request
from datetime import date, time
from app.models import Reservation, CommonArea
from app.schemas.reservation import ReservationCreate, ReservationUpdate, ReservationResponse, ReservationList
from app.utils.exceptions import NotFoundError, ConflictError, ValidationError
from app.utils.audit import create_audit_log
from math import ceil


class ReservationController:
    """Controller para operações com reservas."""
    
    @staticmethod
    def create_reservation(db: Session, reservation_data: ReservationCreate, request: Request, current_user_id: int) -> ReservationResponse:
        """Cria uma nova reserva."""
        # Verifica se área comum existe
        common_area = db.query(CommonArea).filter(CommonArea.id == reservation_data.common_area_id).first()
        if not common_area:
            raise NotFoundError("Área comum não encontrada")
        
        if not common_area.is_active:
            raise ValidationError("Área comum não está ativa")
        
        # Verifica conflitos de horário
        conflicting = db.query(Reservation).filter(
            Reservation.common_area_id == reservation_data.common_area_id,
            Reservation.reservation_date == reservation_data.reservation_date,
            Reservation.status.in_(["pending", "confirmed"]),
            Reservation.start_time < reservation_data.end_time,
            Reservation.end_time > reservation_data.start_time
        ).first()
        
        if conflicting:
            raise ConflictError("Já existe uma reserva neste horário")
        
        reservation = Reservation(**reservation_data.dict(), created_by=current_user_id)
        db.add(reservation)
        db.commit()
        db.refresh(reservation)
        
        create_audit_log(
            db=db,
            action="reservation_created",
            resource_type="reservation",
            resource_id=reservation.id,
            user_id=current_user_id,
            request=request
        )
        
        return ReservationResponse.model_validate(reservation)
    
    @staticmethod
    def get_reservations(
        db: Session,
        skip: int = 0,
        limit: int = 10,
        common_area_id: Optional[int] = None,
        unit_id: Optional[int] = None,
        reservation_date: Optional[date] = None,
        status: Optional[str] = None
    ) -> ReservationList:
        """Lista reservas com paginação."""
        from app.models import Unit
        
        query = db.query(Reservation)
        
        if common_area_id is not None:
            query = query.filter(Reservation.common_area_id == common_area_id)
        
        if unit_id is not None:
            query = query.filter(Reservation.unit_id == unit_id)
        
        if reservation_date:
            query = query.filter(Reservation.reservation_date == reservation_date)
        
        if status:
            query = query.filter(Reservation.status == status)
        
        total = query.count()
        reservations = query.offset(skip).limit(limit).all()
        
        # Enriquecer com informações de área comum, condomínio e unidade
        items = []
        for r in reservations:
            reservation_dict = ReservationResponse.model_validate(r).model_dump()
            
            # Busca informações da área comum
            common_area = db.query(CommonArea).filter(CommonArea.id == r.common_area_id).first()
            if common_area:
                reservation_dict["common_area_name"] = common_area.name
                reservation_dict["condo_id"] = common_area.condo_id
            
            # Busca informações da unidade
            unit = db.query(Unit).filter(Unit.id == r.unit_id).first()
            if unit:
                reservation_dict["unit_number"] = unit.number
                reservation_dict["unit_block"] = unit.block
                reservation_dict["condo_id"] = unit.condo_id
            
            items.append(ReservationResponse.model_validate(reservation_dict))
        
        return ReservationList(
            items=items,
            total=total,
            page=skip // limit + 1 if limit > 0 else 1,
            size=limit,
            pages=ceil(total / limit) if limit > 0 else 1
        )
    
    @staticmethod
    def get_reservation(db: Session, reservation_id: int) -> ReservationResponse:
        """Obtém uma reserva por ID."""
        from app.models import Unit
        
        reservation = db.query(Reservation).filter(Reservation.id == reservation_id).first()
        if not reservation:
            raise NotFoundError("Reserva não encontrada")
        
        reservation_dict = ReservationResponse.model_validate(reservation).model_dump()
        
        # Busca informações da área comum
        common_area = db.query(CommonArea).filter(CommonArea.id == reservation.common_area_id).first()
        if common_area:
            reservation_dict["common_area_name"] = common_area.name
            reservation_dict["condo_id"] = common_area.condo_id
        
        # Busca informações da unidade
        unit = db.query(Unit).filter(Unit.id == reservation.unit_id).first()
        if unit:
            reservation_dict["unit_number"] = unit.number
            reservation_dict["unit_block"] = unit.block
            reservation_dict["condo_id"] = unit.condo_id
        
        return ReservationResponse.model_validate(reservation_dict)
    
    @staticmethod
    def update_reservation(
        db: Session,
        reservation_id: int,
        reservation_data: ReservationUpdate,
        request: Request,
        current_user_id: int
    ) -> ReservationResponse:
        """Atualiza uma reserva."""
        reservation = db.query(Reservation).filter(Reservation.id == reservation_id).first()
        if not reservation:
            raise NotFoundError("Reserva não encontrada")
        
        old_status = reservation.status
        old_date = reservation.reservation_date
        old_start = reservation.start_time
        old_end = reservation.end_time
        
        # Atualiza campos
        if reservation_data.reservation_date is not None:
            reservation.reservation_date = reservation_data.reservation_date
        if reservation_data.start_time is not None:
            reservation.start_time = reservation_data.start_time
        if reservation_data.end_time is not None:
            reservation.end_time = reservation_data.end_time
        if reservation_data.notes is not None:
            reservation.notes = reservation_data.notes
        if reservation_data.status is not None:
            reservation.status = reservation_data.status
        
        db.commit()
        db.refresh(reservation)
        
        # Cria log de auditoria
        details = {}
        if old_status != reservation.status:
            details["status"] = {"old": old_status, "new": reservation.status}
        if old_date != reservation.reservation_date:
            details["reservation_date"] = {"old": str(old_date), "new": str(reservation.reservation_date)}
        if old_start != reservation.start_time:
            details["start_time"] = {"old": str(old_start), "new": str(reservation.start_time)}
        if old_end != reservation.end_time:
            details["end_time"] = {"old": str(old_end), "new": str(reservation.end_time)}
        
        create_audit_log(
            db=db,
            action="reservation_updated",
            resource_type="reservation",
            resource_id=reservation.id,
            user_id=current_user_id,
            request=request,
            details=details if details else None
        )
        
        return ReservationController.get_reservation(db, reservation_id)
    
    @staticmethod
    def approve_reservation(db: Session, reservation_id: int, request: Request, current_user_id: int) -> ReservationResponse:
        """Aprova uma reserva."""
        reservation = db.query(Reservation).filter(Reservation.id == reservation_id).first()
        if not reservation:
            raise NotFoundError("Reserva não encontrada")
        
        old_status = reservation.status
        reservation.status = "confirmed"
        db.commit()
        db.refresh(reservation)
        
        create_audit_log(
            db=db,
            action="reservation_approved",
            resource_type="reservation",
            resource_id=reservation.id,
            user_id=current_user_id,
            request=request,
            details={"status": {"old": old_status, "new": "confirmed"}}
        )
        
        return ReservationController.get_reservation(db, reservation_id)
    
    @staticmethod
    def reject_reservation(db: Session, reservation_id: int, request: Request, current_user_id: int) -> ReservationResponse:
        """Reprova uma reserva."""
        reservation = db.query(Reservation).filter(Reservation.id == reservation_id).first()
        if not reservation:
            raise NotFoundError("Reserva não encontrada")
        
        old_status = reservation.status
        reservation.status = "rejected"
        db.commit()
        db.refresh(reservation)
        
        create_audit_log(
            db=db,
            action="reservation_rejected",
            resource_type="reservation",
            resource_id=reservation.id,
            user_id=current_user_id,
            request=request,
            details={"status": {"old": old_status, "new": "rejected"}}
        )
        
        return ReservationController.get_reservation(db, reservation_id)
    
    @staticmethod
    def cancel_reservation(db: Session, reservation_id: int, request: Request, current_user_id: int) -> ReservationResponse:
        """Cancela uma reserva."""
        reservation = db.query(Reservation).filter(Reservation.id == reservation_id).first()
        if not reservation:
            raise NotFoundError("Reserva não encontrada")
        
        old_status = reservation.status
        reservation.status = "cancelled"
        db.commit()
        db.refresh(reservation)
        
        create_audit_log(
            db=db,
            action="reservation_cancelled",
            resource_type="reservation",
            resource_id=reservation.id,
            user_id=current_user_id,
            request=request,
            details={"status": {"old": old_status, "new": "cancelled"}}
        )
        
        return ReservationController.get_reservation(db, reservation_id)




