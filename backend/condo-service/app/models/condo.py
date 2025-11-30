"""Model de condomínio."""
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.base import Base


class Condo(Base):
    """Model de condomínio."""
    
    __tablename__ = "condos"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False, index=True)
    cnpj = Column(String(18), unique=True, nullable=True, index=True)
    address = Column(Text, nullable=False)
    address_number = Column(String(20), nullable=True)
    city = Column(String(100), nullable=False)
    state = Column(String(2), nullable=False)
    zip_code = Column(String(10), nullable=True)
    phone = Column(String(20), nullable=True)
    email = Column(String(255), nullable=True)
    syndicate_id = Column(Integer, nullable=True, index=True)  # FK para auth_db.users.id (validação via API)
    is_active = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    
    # Relacionamentos
    email_config = relationship("EmailConfig", back_populates="condo", uselist=False, cascade="all, delete-orphan")
    employees = relationship("Employee", back_populates="condo", cascade="all, delete-orphan")
    visitors = relationship("Visitor", back_populates="condo", cascade="all, delete-orphan")
    patrimony = relationship("Patrimony", back_populates="condo", cascade="all, delete-orphan")
    announcements = relationship("Announcement", back_populates="condo", cascade="all, delete-orphan")
    events = relationship("Event", back_populates="condo", cascade="all, delete-orphan")
    meetings = relationship("Meeting", back_populates="condo", cascade="all, delete-orphan")
    documents = relationship("Document", back_populates="condo", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<Condo(id={self.id}, name={self.name})>"




