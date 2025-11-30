"""Schemas de configuração de e-mail."""
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class EmailConfigBase(BaseModel):
    """Schema base de configuração de e-mail."""
    email: str = Field(..., max_length=255)
    email_password: str = Field(..., min_length=1)
    smtp_server: str = Field(..., max_length=255)
    smtp_port: int = Field(587, ge=1, le=65535)
    use_tls: bool = True
    from_name: Optional[str] = Field(None, max_length=255)


class EmailConfigCreate(EmailConfigBase):
    """Schema para criação de configuração de e-mail."""
    condo_id: int


class EmailConfigUpdate(BaseModel):
    """Schema para atualização de configuração de e-mail."""
    email: Optional[str] = Field(None, max_length=255)
    email_password: Optional[str] = Field(None, min_length=1)
    smtp_server: Optional[str] = Field(None, max_length=255)
    smtp_port: Optional[int] = Field(None, ge=1, le=65535)
    use_tls: Optional[bool] = None
    from_name: Optional[str] = Field(None, max_length=255)


class EmailConfigResponse(EmailConfigBase):
    """Schema de resposta de configuração de e-mail."""
    id: int
    condo_id: int
    created_at: datetime
    updated_at: datetime
    
    model_config = {"from_attributes": True}






