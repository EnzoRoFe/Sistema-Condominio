"""Model de visitante."""
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.base import Base


class Visitor(Base):
    """Model de visitante."""
    
    __tablename__ = "visitors"
    
    id = Column(Integer, primary_key=True, index=True)
    condo_id = Column(Integer, ForeignKey("condos.id", ondelete="CASCADE"), nullable=False, index=True)
    unit_id = Column(Integer, nullable=False, index=True)  # FK para unit_db.units.id (validação via API)
    visitor_name = Column(String(255), nullable=False)
    visitor_document = Column(String(20), nullable=True)
    visitor_phone = Column(String(20), nullable=True)
    entry_time = Column(DateTime(timezone=True), nullable=True, index=True)
    exit_time = Column(DateTime(timezone=True), nullable=True)
    authorized_by = Column(Integer, nullable=True)  # FK para auth_db.users.id (validação via API)
    status = Column(String(20), nullable=False, default="pending", index=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    
    # Relacionamentos
    condo = relationship("Condo", back_populates="visitors")
    
    def __repr__(self):
        return f"<Visitor(id={self.id}, visitor_name={self.visitor_name})>"






