"""Model de ata."""
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.base import Base


class Minutes(Base):
    """Model de ata."""
    
    __tablename__ = "minutes"
    
    id = Column(Integer, primary_key=True, index=True)
    meeting_id = Column(Integer, ForeignKey("meetings.id", ondelete="CASCADE"), unique=True, nullable=False, index=True)
    title = Column(String(255), nullable=True)  # Título da ata (opcional, pode usar título da reunião)
    content = Column(Text, nullable=False)
    status = Column(String(20), nullable=False, default="draft", index=True)  # draft, approved, final
    approved_by = Column(Integer, nullable=True)  # FK para auth_db.users.id (validação via API)
    approval_date = Column(DateTime(timezone=True), nullable=True)
    version = Column(Integer, nullable=False, default=1)
    is_final = Column(Boolean, nullable=False, default=False)
    pdf_path = Column(String(500), nullable=True)
    email_sent = Column(Boolean, nullable=False, default=False)  # Indica se foi enviada por email
    email_sent_at = Column(DateTime(timezone=True), nullable=True)  # Data do envio
    attachments = Column(Text, nullable=True)  # JSON com lista de documentos anexos
    created_by = Column(Integer, nullable=False)  # FK para auth_db.users.id (validação via API)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    
    # Relacionamentos
    meeting = relationship("Meeting", back_populates="minutes")
    history = relationship("MinutesHistory", back_populates="minutes", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<Minutes(id={self.id}, meeting_id={self.meeting_id})>"


class MinutesHistory(Base):
    """Model de histórico de ata."""
    
    __tablename__ = "minutes_history"
    
    id = Column(Integer, primary_key=True, index=True)
    minutes_id = Column(Integer, ForeignKey("minutes.id", ondelete="CASCADE"), nullable=False, index=True)
    action = Column(String(50), nullable=False, index=True)
    details = Column(String, nullable=True)  # JSON como string
    changed_by = Column(Integer, nullable=True)  # FK para auth_db.users.id (validação via API)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False, index=True)
    
    # Relacionamentos
    minutes = relationship("Minutes", back_populates="history")
    
    def __repr__(self):
        return f"<MinutesHistory(id={self.id}, minutes_id={self.minutes_id}, action={self.action})>"




