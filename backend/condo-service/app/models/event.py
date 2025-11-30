"""Model de evento."""
from sqlalchemy import Column, Integer, String, Date, Time, DateTime, ForeignKey, Text, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.base import Base


class Event(Base):
    """Model de evento."""
    
    __tablename__ = "events"
    
    id = Column(Integer, primary_key=True, index=True)
    condo_id = Column(Integer, ForeignKey("condos.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    event_date = Column(Date, nullable=False, index=True)
    event_time = Column(Time, nullable=True)
    location = Column(String(255), nullable=True)
    max_participants = Column(Integer, nullable=True)
    is_active = Column(Boolean, nullable=False, default=True)
    created_by = Column(Integer, nullable=False)  # FK para auth_db.users.id (validação via API)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    
    # Relacionamentos
    condo = relationship("Condo", back_populates="events")
    
    def __repr__(self):
        return f"<Event(id={self.id}, title={self.title})>"



