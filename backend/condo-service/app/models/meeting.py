"""Model de reunião."""
from sqlalchemy import Column, Integer, String, Date, Time, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from sqlalchemy.dialects.postgresql import JSON
from app.database.base import Base


class Meeting(Base):
    """Model de reunião."""
    
    __tablename__ = "meetings"
    
    id = Column(Integer, primary_key=True, index=True)
    condo_id = Column(Integer, ForeignKey("condos.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    agenda = Column(Text, nullable=True)  # Pauta
    meeting_date = Column(Date, nullable=False, index=True)
    meeting_time = Column(Time, nullable=False)
    location = Column(String(255), nullable=True)
    meeting_type = Column(String(50), nullable=False, default="ordinary")
    status = Column(String(20), nullable=False, default="scheduled", index=True)
    participants = Column(JSON, nullable=True)  # Lista de IDs de usuários participantes
    pdf_path = Column(String(500), nullable=True)  # Caminho do PDF da reunião
    created_by = Column(Integer, nullable=False)  # FK para auth_db.users.id (validação via API)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    
    # Relacionamentos
    condo = relationship("Condo", back_populates="meetings")
    history = relationship("MeetingHistory", back_populates="meeting", cascade="all, delete-orphan")
    minutes = relationship("Minutes", back_populates="meeting", uselist=False, cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<Meeting(id={self.id}, title={self.title})>"


class MeetingHistory(Base):
    """Model de histórico de reunião."""
    
    __tablename__ = "meeting_history"
    
    id = Column(Integer, primary_key=True, index=True)
    meeting_id = Column(Integer, ForeignKey("meetings.id", ondelete="CASCADE"), nullable=False, index=True)
    action = Column(String(50), nullable=False, index=True)
    details = Column(String, nullable=True)  # JSON como string
    changed_by = Column(Integer, nullable=True)  # FK para auth_db.users.id (validação via API)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False, index=True)
    
    # Relacionamentos
    meeting = relationship("Meeting", back_populates="history")
    
    def __repr__(self):
        return f"<MeetingHistory(id={self.id}, meeting_id={self.meeting_id}, action={self.action})>"




