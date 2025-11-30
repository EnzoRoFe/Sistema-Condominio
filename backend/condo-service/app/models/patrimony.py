"""Model de patrimônio."""
from sqlalchemy import Column, Integer, String, Date, DateTime, ForeignKey, Numeric, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.base import Base


class Patrimony(Base):
    """Model de patrimônio."""
    
    __tablename__ = "patrimony"
    
    id = Column(Integer, primary_key=True, index=True)
    condo_id = Column(Integer, ForeignKey("condos.id", ondelete="CASCADE"), nullable=False, index=True)
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    category = Column(String(50), nullable=False, index=True)
    brand = Column(String(100), nullable=True)
    model = Column(String(100), nullable=True)
    serial_number = Column(String(100), nullable=True)
    acquisition_date = Column(Date, nullable=True)
    acquisition_value = Column(Numeric(10, 2), nullable=True)
    current_value = Column(Numeric(10, 2), nullable=True)
    location = Column(String(255), nullable=True)
    status = Column(String(20), nullable=False, default="active", index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    
    # Relacionamentos
    condo = relationship("Condo", back_populates="patrimony")
    history = relationship("PatrimonyHistory", back_populates="patrimony", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<Patrimony(id={self.id}, name={self.name})>"


class PatrimonyHistory(Base):
    """Model de histórico de patrimônio."""
    
    __tablename__ = "patrimony_history"
    
    id = Column(Integer, primary_key=True, index=True)
    patrimony_id = Column(Integer, ForeignKey("patrimony.id", ondelete="CASCADE"), nullable=False, index=True)
    action = Column(String(50), nullable=False, index=True)
    details = Column(String, nullable=True)  # JSON como string
    changed_by = Column(Integer, nullable=True)  # FK para auth_db.users.id (validação via API)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False, index=True)
    
    # Relacionamentos
    patrimony = relationship("Patrimony", back_populates="history")
    
    def __repr__(self):
        return f"<PatrimonyHistory(id={self.id}, patrimony_id={self.patrimony_id}, action={self.action})>"






