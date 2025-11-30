"""Controller de configuração de e-mail."""
from sqlalchemy.orm import Session
from fastapi import Request
from app.models import EmailConfig
from app.schemas.email_config import EmailConfigCreate, EmailConfigUpdate, EmailConfigResponse
from app.utils.exceptions import NotFoundError
from app.utils.audit import create_audit_log
from cryptography.fernet import Fernet
import base64
import os


class EmailConfigController:
    """Controller para operações com configuração de e-mail."""
    
    @staticmethod
    def _encrypt_password(password: str) -> str:
        """Criptografa senha de e-mail."""
        key = os.getenv("ENCRYPTION_KEY", Fernet.generate_key().decode())
        f = Fernet(key.encode())
        return f.encrypt(password.encode()).decode()
    
    @staticmethod
    def _decrypt_password(encrypted: str) -> str:
        """Descriptografa senha de e-mail."""
        key = os.getenv("ENCRYPTION_KEY", "")
        if not key:
            return encrypted  # Se não houver chave, retorna como está
        f = Fernet(key.encode())
        return f.decrypt(encrypted.encode()).decode()
    
    @staticmethod
    def create_email_config(db: Session, config_data: EmailConfigCreate, request: Request, current_user_id: int) -> EmailConfigResponse:
        """Cria configuração de e-mail."""
        data = config_data.dict()
        data["email_password"] = EmailConfigController._encrypt_password(data["email_password"])
        config = EmailConfig(**data)
        db.add(config)
        db.commit()
        db.refresh(config)
        
        create_audit_log(
            db=db,
            action="email_config_created",
            resource_type="email_config",
            resource_id=config.id,
            user_id=current_user_id,
            request=request
        )
        
        return EmailConfigResponse.model_validate(config)
    
    @staticmethod
    def get_email_config(db: Session, condo_id: int) -> EmailConfigResponse:
        """Obtém configuração de e-mail do condomínio."""
        config = db.query(EmailConfig).filter(EmailConfig.condo_id == condo_id).first()
        if not config:
            raise NotFoundError("Configuração de e-mail não encontrada")
        return EmailConfigResponse.model_validate(config)
    
    @staticmethod
    def update_email_config(db: Session, condo_id: int, config_data: EmailConfigUpdate, request: Request, current_user_id: int) -> EmailConfigResponse:
        """Atualiza configuração de e-mail."""
        config = db.query(EmailConfig).filter(EmailConfig.condo_id == condo_id).first()
        if not config:
            raise NotFoundError("Configuração de e-mail não encontrada")
        
        update_data = config_data.dict(exclude_unset=True)
        if "email_password" in update_data:
            update_data["email_password"] = EmailConfigController._encrypt_password(update_data["email_password"])
        
        for key, value in update_data.items():
            setattr(config, key, value)
        
        db.commit()
        db.refresh(config)
        
        create_audit_log(
            db=db,
            action="email_config_updated",
            resource_type="email_config",
            resource_id=config.id,
            user_id=current_user_id,
            request=request
        )
        
        return EmailConfigResponse.model_validate(config)






