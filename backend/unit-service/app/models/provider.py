"""Model de prestador."""
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.base import Base


class Provider(Base):
    """Model de prestador de serviços."""
    
    __tablename__ = "providers"
    
    id = Column(Integer, primary_key=True, index=True)
    condo_id = Column(Integer, nullable=False, index=True)  # FK para condo_db.condos.id (validação via API)
    name = Column(String(255), nullable=False)
    cnpj_cpf = Column(String(18), nullable=True, index=True)
    contact_name = Column(String(255), nullable=True)
    phone = Column(String(20), nullable=True)
    email = Column(String(255), nullable=True)
    address = Column(Text, nullable=True)
    service_type = Column(String(50), nullable=False, index=True)
    is_active = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    
    # Relacionamentos
    purchase_budgets = relationship("PurchaseBudget", back_populates="provider", cascade="all, delete-orphan")
    service_budgets = relationship("ServiceBudget", back_populates="provider", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<Provider(id={self.id}, name={self.name})>"






