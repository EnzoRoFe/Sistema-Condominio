"""Model de unidade."""
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Numeric
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.base import Base


class Unit(Base):
    """Model de unidade do condomínio."""
    
    __tablename__ = "units"
    
    id = Column(Integer, primary_key=True, index=True)
    condo_id = Column(Integer, nullable=False, index=True)  # FK para condo_db.condos.id (validação via API)
    block = Column(String(10), nullable=True, index=True)
    number = Column(String(20), nullable=False, index=True)
    type = Column(String(50), nullable=False, default="apartment")
    area = Column(Numeric(10, 2), nullable=True)
    owner_name = Column(String(255), nullable=True)
    owner_document = Column(String(20), nullable=True)
    owner_phone = Column(String(20), nullable=True)
    owner_email = Column(String(255), nullable=True)
    user_id = Column(Integer, nullable=True, index=True)  # FK para auth_db.users.id (validação via API)
    status = Column(String(20), nullable=False, default="ocupada", index=True)  # ocupada, vazia, manutencao
    is_occupied = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    
    # Relacionamentos
    reservations = relationship("Reservation", back_populates="unit", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<Unit(id={self.id}, block={self.block}, number={self.number})>"




