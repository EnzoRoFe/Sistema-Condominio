"""Configurações da aplicação."""
from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    """Configurações da aplicação carregadas de variáveis de ambiente."""
    
    # Aplicação
    APP_NAME: str = "Login Service"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False
    
    # Banco de Dados
    DATABASE_URL: str
    DB_ECHO: bool = False
    
    # JWT
    JWT_SECRET: str
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRATION_HOURS: int = 1
    JWT_REFRESH_EXPIRATION_DAYS: int = 7
    
    # CORS
    CORS_ORIGINS: str = "*"  # Pode ser string ou lista, será processado no main
    CORS_CREDENTIALS: bool = True
    CORS_METHODS: str = "*"
    CORS_HEADERS: str = "*"
    
    # Outros Serviços
    CONDO_SERVICE_URL: Optional[str] = None
    UNIT_SERVICE_URL: Optional[str] = None
    
    # Logging
    LOG_LEVEL: str = "INFO"
    
    class Config:
        env_file = ".env"
        case_sensitive = True
        extra = "ignore"  # Ignora variáveis extras no .env


settings = Settings()

