"""Configurações da aplicação."""
from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    """Configurações da aplicação carregadas de variáveis de ambiente."""
    
    # Aplicação
    APP_NAME: str = "Condo Service"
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
    UNIT_SERVICE_URL: Optional[str] = None
    
    # CORS
    CORS_ORIGINS: str = "*"
    CORS_CREDENTIALS: bool = True
    CORS_METHODS: str = "*"
    CORS_HEADERS: str = "*"
    
    # Upload de Arquivos
    UPLOAD_DIR: str = "./uploads"
    MAX_UPLOAD_SIZE: int = 10485760  # 10MB
    
    # Logging
    LOG_LEVEL: str = "INFO"
    
    class Config:
        env_file = ".env"
        case_sensitive = True
        extra = "ignore"  # Ignora variáveis extras no .env


settings = Settings()

