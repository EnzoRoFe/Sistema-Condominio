"""Model de orçamento de serviço."""
from sqlalchemy import Column, Integer, String, Date, DateTime, ForeignKey, Numeric, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.base import Base


class ServiceBudget(Base):
    """Model de orçamento de serviço."""
    
    __tablename__ = "service_budgets"
    
    id = Column(Integer, primary_key=True, index=True)
    condo_id = Column(Integer, nullable=False, index=True)  # FK para condo_db.condos.id (validação via API)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    provider_id = Column(Integer, ForeignKey("providers.id", ondelete="SET NULL"), nullable=True, index=True)
    total_amount = Column(Numeric(10, 2), nullable=False, default=0.00)
    status = Column(String(20), nullable=False, default="draft", index=True)
    request_date = Column(Date, nullable=False, index=True)
    approval_date = Column(Date, nullable=True)
    executed_date = Column(Date, nullable=True)
    service_start_date = Column(Date, nullable=True)
    service_end_date = Column(Date, nullable=True)
    requested_by = Column(Integer, nullable=False)  # FK para auth_db.users.id (validação via API)
    approved_by = Column(Integer, nullable=True)  # FK para auth_db.users.id (validação via API)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    
    # Relacionamentos
    provider = relationship("Provider", back_populates="service_budgets")
    items = relationship("ServiceBudgetItem", back_populates="service_budget", cascade="all, delete-orphan")
    history = relationship("ServiceBudgetHistory", back_populates="service_budget", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<ServiceBudget(id={self.id}, title={self.title})>"


class ServiceBudgetItem(Base):
    """Model de item de orçamento de serviço."""
    
    __tablename__ = "service_budget_items"
    
    id = Column(Integer, primary_key=True, index=True)
    service_budget_id = Column(Integer, ForeignKey("service_budgets.id", ondelete="CASCADE"), nullable=False, index=True)
    description = Column(String(255), nullable=False)
    quantity = Column(Numeric(10, 2), nullable=False)
    unit_price = Column(Numeric(10, 2), nullable=False)
    total_price = Column(Numeric(10, 2), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    
    # Relacionamentos
    service_budget = relationship("ServiceBudget", back_populates="items")
    
    def __repr__(self):
        return f"<ServiceBudgetItem(id={self.id}, service_budget_id={self.service_budget_id})>"


class ServiceBudgetHistory(Base):
    """Model de histórico de orçamento de serviço."""
    
    __tablename__ = "service_budget_history"
    
    id = Column(Integer, primary_key=True, index=True)
    service_budget_id = Column(Integer, ForeignKey("service_budgets.id", ondelete="CASCADE"), nullable=False, index=True)
    action = Column(String(50), nullable=False, index=True)
    details = Column(String, nullable=True)  # JSON como string
    changed_by = Column(Integer, nullable=True)  # FK para auth_db.users.id (validação via API)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False, index=True)
    
    # Relacionamentos
    service_budget = relationship("ServiceBudget", back_populates="history")
    
    def __repr__(self):
        return f"<ServiceBudgetHistory(id={self.id}, service_budget_id={self.service_budget_id}, action={self.action})>"






