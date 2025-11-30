"""Rotas de configuração de e-mail."""
from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.schemas.email_config import EmailConfigCreate, EmailConfigUpdate, EmailConfigResponse
from app.controllers.email_config_controller import EmailConfigController
from app.middleware.auth_middleware import get_current_user, require_permission

router = APIRouter(prefix="/api/email-configs", tags=["Configuração de E-mail"])


@router.post("", response_model=EmailConfigResponse, status_code=201)
async def create_email_config(
    config_data: EmailConfigCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("email_config:create"))
):
    return EmailConfigController.create_email_config(db, config_data, request, current_user["id"])


@router.get("/condo/{condo_id}", response_model=EmailConfigResponse)
async def get_email_config(
    condo_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    return EmailConfigController.get_email_config(db, condo_id)


@router.put("/condo/{condo_id}", response_model=EmailConfigResponse)
async def update_email_config(
    condo_id: int,
    config_data: EmailConfigUpdate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("email_config:update"))
):
    return EmailConfigController.update_email_config(db, condo_id, config_data, request, current_user["id"])

