"""Model de configuração de e-mail."""
from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.base import Base


class EmailConfig(Base):
    """Model de configuração de e-mail do condomínio."""
    
    __tablename__ = "email_configs"
    
    id = Column(Integer, primary_key=True, index=True)
    condo_id = Column(Integer, ForeignKey("condos.id", ondelete="CASCADE"), unique=True, nullable=False, index=True)
    email = Column(String(255), nullable=False)
    email_password = Column(String(255), nullable=False)  # Criptografado
    smtp_server = Column(String(255), nullable=False)
    smtp_port = Column(Integer, nullable=False, default=587)
    use_tls = Column(Boolean, nullable=False, default=True)
    from_name = Column(String(255), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    
    # Relacionamentos
    condo = relationship("Condo", back_populates="email_config")
    
    def __repr__(self):
        return f"<EmailConfig(id={self.id}, condo_id={self.condo_id})>"






