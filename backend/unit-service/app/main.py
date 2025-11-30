"""Aplicação principal FastAPI."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.views import units, providers, common_areas, reservations, purchase_budgets, service_budgets, audit

# Cria aplicação FastAPI
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Microserviço de gerenciamento de unidades, reservas e orçamentos",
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
app.include_router(units.router)
app.include_router(providers.router)
app.include_router(common_areas.router)
app.include_router(reservations.router)
app.include_router(purchase_budgets.router)
app.include_router(service_budgets.router)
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






