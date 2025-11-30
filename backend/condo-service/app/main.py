"""Aplicação principal FastAPI."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.views import (
    condos, meetings, minutes, audit, employees, visitors, patrimony,
    announcements, events, documents, email_config
)

# Cria aplicação FastAPI
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Microserviço de gerenciamento de condomínio",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configura CORS
cors_origins = settings.CORS_ORIGINS.split(",") if "," in settings.CORS_ORIGINS else [settings.CORS_ORIGINS]
cors_methods = settings.CORS_METHODS.split(",") if "," in settings.CORS_METHODS else [settings.CORS_METHODS]
cors_headers = settings.CORS_HEADERS.split(",") if "," in settings.CORS_HEADERS else [settings.CORS_HEADERS]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=settings.CORS_CREDENTIALS,
    allow_methods=cors_methods,
    allow_headers=cors_headers,
)

# Registra rotas
app.include_router(condos.router)
app.include_router(email_config.router)
app.include_router(employees.router)
app.include_router(visitors.router)
app.include_router(patrimony.router)
app.include_router(announcements.router)
app.include_router(events.router)
app.include_router(meetings.router)
app.include_router(minutes.router)
app.include_router(documents.router)
app.include_router(audit.router)


@app.get("/", tags=["Root"])
async def root():
    """Endpoint raiz."""
    return {
        "service": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "status": "running"
    }


@app.get("/health", tags=["Health"])
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "service": settings.APP_NAME,
        "version": settings.APP_VERSION
    }

