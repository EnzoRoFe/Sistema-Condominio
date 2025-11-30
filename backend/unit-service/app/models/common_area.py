"""Model de área comum."""
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.base import Base


class CommonArea(Base):
    """Model de área comum."""
    
    __tablename__ = "common_areas"
    
    id = Column(Integer, primary_key=True, index=True)
    condo_id = Column(Integer, nullable=False, index=True)  # FK para condo_db.condos.id (validação via API)
    name = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=True)
    capacity = Column(Integer, nullable=True)
    has_equipment = Column(Boolean, nullable=False, default=False)
    equipment_description = Column(Text, nullable=True)
    is_active = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    
    # Relacionamentos
    reservations = relationship("Reservation", back_populates="common_area", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<CommonArea(id={self.id}, name={self.name})>"






