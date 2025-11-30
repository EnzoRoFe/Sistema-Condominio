"""Model de reserva."""
from sqlalchemy import Column, Integer, String, Date, Time, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.base import Base


class Reservation(Base):
    """Model de reserva de área comum."""
    
    __tablename__ = "reservations"
    
    id = Column(Integer, primary_key=True, index=True)
    common_area_id = Column(Integer, ForeignKey("common_areas.id", ondelete="CASCADE"), nullable=False, index=True)
    unit_id = Column(Integer, ForeignKey("units.id", ondelete="CASCADE"), nullable=False, index=True)
    reservation_date = Column(Date, nullable=False, index=True)
    start_time = Column(Time, nullable=False)
    end_time = Column(Time, nullable=False)
    status = Column(String(20), nullable=False, default="pending", index=True)
    notes = Column(Text, nullable=True)
    created_by = Column(Integer, nullable=False)  # FK para auth_db.users.id (validação via API)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    
    # Relacionamentos
    common_area = relationship("CommonArea", back_populates="reservations")
    unit = relationship("Unit", back_populates="reservations")
    
    def __repr__(self):
        return f"<Reservation(id={self.id}, common_area_id={self.common_area_id}, reservation_date={self.reservation_date})>"






