"""Model de orçamento de compra."""
from sqlalchemy import Column, Integer, String, Date, DateTime, ForeignKey, Numeric, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.base import Base


class PurchaseBudget(Base):
    """Model de orçamento de compra."""
    
    __tablename__ = "purchase_budgets"
    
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
    requested_by = Column(Integer, nullable=False)  # FK para auth_db.users.id (validação via API)
    approved_by = Column(Integer, nullable=True)  # FK para auth_db.users.id (validação via API)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    
    # Relacionamentos
    provider = relationship("Provider", back_populates="purchase_budgets")
    items = relationship("PurchaseBudgetItem", back_populates="purchase_budget", cascade="all, delete-orphan")
    history = relationship("PurchaseBudgetHistory", back_populates="purchase_budget", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<PurchaseBudget(id={self.id}, title={self.title})>"


class PurchaseBudgetItem(Base):
    """Model de item de orçamento de compra."""
    
    __tablename__ = "purchase_budget_items"
    
    id = Column(Integer, primary_key=True, index=True)
    purchase_budget_id = Column(Integer, ForeignKey("purchase_budgets.id", ondelete="CASCADE"), nullable=False, index=True)
    description = Column(String(255), nullable=False)
    quantity = Column(Numeric(10, 2), nullable=False)
    unit_price = Column(Numeric(10, 2), nullable=False)
    total_price = Column(Numeric(10, 2), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    
    # Relacionamentos
    purchase_budget = relationship("PurchaseBudget", back_populates="items")
    
    def __repr__(self):
        return f"<PurchaseBudgetItem(id={self.id}, purchase_budget_id={self.purchase_budget_id})>"


class PurchaseBudgetHistory(Base):
    """Model de histórico de orçamento de compra."""
    
    __tablename__ = "purchase_budget_history"
    
    id = Column(Integer, primary_key=True, index=True)
    purchase_budget_id = Column(Integer, ForeignKey("purchase_budgets.id", ondelete="CASCADE"), nullable=False, index=True)
    action = Column(String(50), nullable=False, index=True)
    details = Column(String, nullable=True)  # JSON como string
    changed_by = Column(Integer, nullable=True)  # FK para auth_db.users.id (validação via API)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False, index=True)
    
    # Relacionamentos
    purchase_budget = relationship("PurchaseBudget", back_populates="history")
    
    def __repr__(self):
        return f"<PurchaseBudgetHistory(id={self.id}, purchase_budget_id={self.purchase_budget_id}, action={self.action})>"






