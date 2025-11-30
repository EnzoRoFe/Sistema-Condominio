"""Configurações da aplicação."""
from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    """Configurações da aplicação carregadas de variáveis de ambiente."""
    
    # Aplicação
    APP_NAME: str = "Unit Service"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False
    
    # Banco de Dados
    DATABASE_URL: str
    DB_ECHO: bool = False
    
    # JWT
    JWT_SECRET: str
    JWT_ALGORITHM: str = "HS256"
    
    # Outros Serviços
    LOGIN_SERVICE_URL: str
    CONDO_SERVICE_URL: Optional[str] = None
    
    # CORS
    CORS_ORIGINS: str = "*"
    CORS_CREDENTIALS: bool = True
    CORS_METHODS: str = "*"
    CORS_HEADERS: str = "*"
    
    # Logging
    LOG_LEVEL: str = "INFO"
    
    class Config:
        env_file = ".env"
        case_sensitive = True
        extra = "ignore"  # Ignora variáveis extras no .env


settings = Settings()

