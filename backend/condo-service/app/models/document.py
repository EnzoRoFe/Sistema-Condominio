"""Model de documento."""
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, Boolean, BigInteger
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.base import Base


class Document(Base):
    """Model de documento."""
    
    __tablename__ = "documents"
    
    id = Column(Integer, primary_key=True, index=True)
    condo_id = Column(Integer, ForeignKey("condos.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    file_path = Column(String(500), nullable=False)
    file_name = Column(String(255), nullable=False)
    file_type = Column(String(50), nullable=True)
    file_size = Column(BigInteger, nullable=True)
    category = Column(String(50), nullable=True, index=True)
    is_public = Column(Boolean, nullable=False, default=False, index=True)
    upload_date = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    uploaded_by = Column(Integer, nullable=False)  # FK para auth_db.users.id (validação via API)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    
    # Relacionamentos
    condo = relationship("Condo", back_populates="documents")
    history = relationship("DocumentHistory", back_populates="document", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<Document(id={self.id}, title={self.title})>"


class DocumentHistory(Base):
    """Model de histórico de documento."""
    
    __tablename__ = "document_history"
    
    id = Column(Integer, primary_key=True, index=True)
    document_id = Column(Integer, ForeignKey("documents.id", ondelete="CASCADE"), nullable=False, index=True)
    action = Column(String(50), nullable=False, index=True)  # download, replacement, update
    details = Column(String, nullable=True)  # JSON como string
    changed_by = Column(Integer, nullable=True)  # FK para auth_db.users.id (validação via API)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False, index=True)
    
    # Relacionamentos
    document = relationship("Document", back_populates="history")
    
    def __repr__(self):
        return f"<DocumentHistory(id={self.id}, document_id={self.document_id}, action={self.action})>"




