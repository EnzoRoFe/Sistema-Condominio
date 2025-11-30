"""Rotas de documentos."""
from fastapi import APIRouter, Depends, Query, UploadFile, Form, Request, Response
from sqlalchemy.orm import Session
from typing import Optional
from app.database.connection import get_db
from app.schemas.document import DocumentResponse, DocumentList
from app.controllers.document_controller import DocumentController
from app.middleware.auth_middleware import get_current_user, require_permission
from app.config import settings
import os

router = APIRouter(prefix="/api/documents", tags=["Documentos"])


@router.post("", response_model=DocumentResponse, status_code=201)
async def create_document(
    request: Request,
    condo_id: int = Form(...),
    title: str = Form(...),
    description: Optional[str] = Form(None),
    category: Optional[str] = Form(None),
    is_public: bool = Form(False),
    file: UploadFile = ...,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("document:create"))
):
    return await DocumentController.create_document(
        db, condo_id, title, description, category, is_public, file, request, current_user["id"]
    )


@router.get("", response_model=DocumentList)
async def get_documents(
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    condo_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    skip = (page - 1) * size
    return DocumentController.get_documents(db, skip, size, condo_id, None)


@router.get("/{document_id}", response_model=DocumentResponse, summary="Obter Documento")
async def get_document(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Obtém um documento por ID."""
    return DocumentController.get_document(db, document_id)


@router.get("/{document_id}/download", summary="Download de Documento")
async def download_document(
    request: Request,
    document_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Faz download de um documento."""
    document = DocumentController.get_document(db, document_id)
    
    # Registra download
    DocumentController.register_download(db, document_id, request, current_user["id"])
    
    # Retorna arquivo
    file_path = document.file_path
    if not os.path.exists(file_path):
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Arquivo não encontrado")
    
    with open(file_path, "rb") as f:
        content = f.read()
    
    return Response(
        content=content,
        media_type=document.file_type or "application/octet-stream",
        headers={
            "Content-Disposition": f'attachment; filename="{document.file_name}"'
        }
    )


@router.post("/{document_id}/replace", response_model=DocumentResponse, summary="Substituir Documento")
async def replace_document(
    request: Request,
    document_id: int,
    file: UploadFile = ...,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("document:update"))
):
    """Substitui um documento."""
    return await DocumentController.replace_document(db, document_id, file, request, current_user["id"])


@router.put("/{document_id}", response_model=DocumentResponse, summary="Atualizar Documento")
async def update_document(
    request: Request,
    document_id: int,
    title: Optional[str] = Form(None),
    description: Optional[str] = Form(None),
    category: Optional[str] = Form(None),
    is_public: Optional[bool] = Form(None),
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("document:update"))
):
    """Atualiza um documento."""
    return DocumentController.update_document(
        db, document_id, title, description, category, is_public, request, current_user["id"]
    )


@router.get("/{document_id}/history", summary="Histórico de Documento")
async def get_document_history(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Obtém o histórico de um documento."""
    return DocumentController.get_document_history(db, document_id)

