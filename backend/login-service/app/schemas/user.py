"""Schemas de usuário."""
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime


class UserBase(BaseModel):
    """Schema base de usuário."""
    username: str = Field(..., min_length=3, max_length=100)
    email: EmailStr
    full_name: str = Field(..., min_length=1, max_length=255)
    phone: Optional[str] = Field(None, max_length=20)
    condo_id: Optional[int] = None
    unit_id: Optional[int] = None
    is_active: bool = True


class UserCreate(UserBase):
    """Schema para criação de usuário."""
    password: str = Field(..., min_length=6)
    group_id: Optional[int] = None


class UserUpdate(BaseModel):
    """Schema para atualização de usuário."""
    email: Optional[EmailStr] = None
    full_name: Optional[str] = Field(None, min_length=1, max_length=255)
    phone: Optional[str] = Field(None, max_length=20)
    condo_id: Optional[int] = None
    unit_id: Optional[int] = None
    group_id: Optional[int] = None
    is_active: Optional[bool] = None
    password: Optional[str] = Field(None, min_length=6)


class UserResponse(UserBase):
    """Schema de resposta de usuário."""
    id: int
    last_login: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime
    
    model_config = {"from_attributes": True}


class UserList(BaseModel):
    """Schema de lista de usuários."""
    items: List[UserResponse]
    total: int
    page: int
    size: int
    pages: int

