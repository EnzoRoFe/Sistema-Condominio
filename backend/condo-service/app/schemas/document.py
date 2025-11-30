"""Schemas de documento."""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class DocumentBase(BaseModel):
    """Schema base de documento."""
    title: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    category: Optional[str] = Field(None, max_length=50)
    is_public: bool = False


class DocumentCreate(DocumentBase):
    """Schema para criação de documento."""
    condo_id: int
    file_name: str
    file_type: Optional[str] = None
    file_size: Optional[int] = None


class DocumentResponse(DocumentBase):
    """Schema de resposta de documento."""
    id: int
    condo_id: int
    condo_name: Optional[str] = None
    file_path: str
    file_name: str
    file_type: Optional[str] = None
    file_size: Optional[int] = None
    upload_date: datetime
    uploaded_by: int
    uploaded_by_name: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    
    model_config = {"from_attributes": True}


class DocumentList(BaseModel):
    """Schema de lista de documentos."""
    items: List[DocumentResponse]
    total: int
    page: int
    size: int
    pages: int


class DocumentHistoryResponse(BaseModel):
    """Schema de resposta de histórico de documento."""
    id: int
    document_id: int
    action: str
    details: Optional[str] = None
    field_name: Optional[str] = None
    old_value: Optional[str] = None
    new_value: Optional[str] = None
    changed_by: Optional[int] = None
    changed_by_name: Optional[str] = None
    created_at: datetime
    
    model_config = {"from_attributes": True}




