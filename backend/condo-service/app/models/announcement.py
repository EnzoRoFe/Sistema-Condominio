"""Model de aviso."""
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.base import Base


class Announcement(Base):
    """Model de aviso."""
    
    __tablename__ = "announcements"
    
    id = Column(Integer, primary_key=True, index=True)
    condo_id = Column(Integer, ForeignKey("condos.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    content = Column(Text, nullable=False)
    priority = Column(String(20), nullable=False, default="medium", index=True)
    target_audience = Column(String(20), nullable=False, default="all")
    publish_date = Column(DateTime(timezone=True), nullable=True, index=True)
    expiry_date = Column(DateTime(timezone=True), nullable=True)
    is_published = Column(Boolean, nullable=False, default=False, index=True)
    attachment_path = Column(String(500), nullable=True)  # Caminho do arquivo anexo
    attachment_name = Column(String(255), nullable=True)  # Nome original do arquivo
    created_by = Column(Integer, nullable=False)  # FK para auth_db.users.id (validação via API)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    
    # Relacionamentos
    condo = relationship("Condo", back_populates="announcements")
    history = relationship("AnnouncementHistory", back_populates="announcement", cascade="all, delete-orphan")
    board = relationship("AnnouncementBoard", back_populates="announcement", uselist=False, cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<Announcement(id={self.id}, title={self.title})>"


class AnnouncementHistory(Base):
    """Model de histórico de aviso."""
    
    __tablename__ = "announcement_history"
    
    id = Column(Integer, primary_key=True, index=True)
    announcement_id = Column(Integer, ForeignKey("announcements.id", ondelete="CASCADE"), nullable=False, index=True)
    action = Column(String(50), nullable=False, index=True)
    details = Column(Text, nullable=True)  # JSON como string
    changed_by = Column(Integer, nullable=True)  # FK para auth_db.users.id (validação via API)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False, index=True)
    
    # Relacionamentos
    announcement = relationship("Announcement", back_populates="history")
    
    def __repr__(self):
        return f"<AnnouncementHistory(id={self.id}, announcement_id={self.announcement_id}, action={self.action})>"


class AnnouncementBoard(Base):
    """Model de quadro de avisos."""
    
    __tablename__ = "announcement_board"
    
    id = Column(Integer, primary_key=True, index=True)
    announcement_id = Column(Integer, ForeignKey("announcements.id", ondelete="CASCADE"), unique=True, nullable=False, index=True)
    display_order = Column(Integer, nullable=False, default=0, index=True)
    views_count = Column(Integer, nullable=False, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    
    # Relacionamentos
    announcement = relationship("Announcement", back_populates="board")
    
    def __repr__(self):
        return f"<AnnouncementBoard(id={self.id}, announcement_id={self.announcement_id})>"




