"""Controller de documentos."""
from sqlalchemy.orm import Session
from typing import Optional
from fastapi import Request, UploadFile
from app.models import Document, DocumentHistory, Condo
from app.schemas.document import DocumentCreate, DocumentResponse, DocumentList, DocumentHistoryResponse
from app.utils.exceptions import NotFoundError
from app.utils.audit import create_audit_log
from app.config import settings
from math import ceil
import os
import uuid
import json


class DocumentController:
    """Controller para operações com documentos."""
    
    @staticmethod
    async def create_document(
        db: Session,
        condo_id: int,
        title: str,
        description: Optional[str],
        category: Optional[str],
        is_public: bool,
        file: UploadFile,
        request: Request,
        current_user_id: int
    ) -> DocumentResponse:
        """Cria um novo documento."""
        # Salva arquivo
        file_ext = os.path.splitext(file.filename)[1]
        file_name = f"{uuid.uuid4()}{file_ext}"
        file_path = os.path.join(settings.UPLOAD_DIR, "documents", str(condo_id), file_name)
        os.makedirs(os.path.dirname(file_path), exist_ok=True)
        
        content = await file.read()
        with open(file_path, "wb") as f:
            f.write(content)
        
        document = Document(
            condo_id=condo_id,
            title=title,
            description=description,
            file_path=file_path,
            file_name=file.filename,
            file_type=file.content_type,
            file_size=len(content),
            category=category,
            is_public=is_public,
            uploaded_by=current_user_id
        )
        
        db.add(document)
        db.commit()
        db.refresh(document)
        
        # Cria histórico
        history = DocumentHistory(
            document_id=document.id,
            action="created",
            changed_by=current_user_id,
            details=json.dumps({"action_type": "upload"})
        )
        db.add(history)
        db.commit()
        
        create_audit_log(
            db=db,
            action="document_created",
            resource_type="document",
            resource_id=document.id,
            user_id=current_user_id,
            request=request
        )
        
        return DocumentController.get_document(db, document.id)
    
    @staticmethod
    def get_document(db: Session, document_id: int) -> DocumentResponse:
        """Obtém um documento por ID."""
        document = db.query(Document).filter(Document.id == document_id).first()
        if not document:
            raise NotFoundError("Documento não encontrado")
        
        # Busca nome do condomínio
        condo = db.query(Condo).filter(Condo.id == document.condo_id).first()
        
        document_dict = DocumentResponse.model_validate(document).model_dump()
        document_dict["condo_name"] = condo.name if condo else None
        
        return DocumentResponse.model_validate(document_dict)
    
    @staticmethod
    def get_documents(
        db: Session,
        skip: int = 0,
        limit: int = 10,
        condo_id: Optional[int] = None,
        is_public: Optional[bool] = None
    ) -> DocumentList:
        """Lista documentos com paginação."""
        query = db.query(Document)
        
        if condo_id is not None:
            query = query.filter(Document.condo_id == condo_id)
        
        if is_public is not None:
            query = query.filter(Document.is_public == is_public)
        
        total = query.count()
        documents = query.order_by(Document.upload_date.desc()).offset(skip).limit(limit).all()
        
        # Enriquecer com informações
        items = []
        for d in documents:
            # Busca nome do condomínio
            condo = db.query(Condo).filter(Condo.id == d.condo_id).first()
            
            document_dict = DocumentResponse.model_validate(d).model_dump()
            document_dict["condo_name"] = condo.name if condo else None
            
            items.append(DocumentResponse.model_validate(document_dict))
        
        return DocumentList(
            items=items,
            total=total,
            page=skip // limit + 1 if limit > 0 else 1,
            size=limit,
            pages=ceil(total / limit) if limit > 0 else 1
        )
    
    @staticmethod
    def register_download(
        db: Session,
        document_id: int,
        request: Request,
        current_user_id: int
    ) -> DocumentResponse:
        """Registra um download de documento."""
        document = db.query(Document).filter(Document.id == document_id).first()
        if not document:
            raise NotFoundError("Documento não encontrado")
        
        # Cria histórico de download
        history = DocumentHistory(
            document_id=document.id,
            action="download",
            changed_by=current_user_id,
            details=json.dumps({"action_type": "download"})
        )
        db.add(history)
        db.commit()
        
        create_audit_log(
            db=db,
            action="document_downloaded",
            resource_type="document",
            resource_id=document.id,
            user_id=current_user_id,
            request=request
        )
        
        return DocumentController.get_document(db, document_id)
    
    @staticmethod
    async def replace_document(
        db: Session,
        document_id: int,
        file: UploadFile,
        request: Request,
        current_user_id: int
    ) -> DocumentResponse:
        """Substitui um documento."""
        document = db.query(Document).filter(Document.id == document_id).first()
        if not document:
            raise NotFoundError("Documento não encontrado")
        
        old_file_path = document.file_path
        old_file_name = document.file_name
        
        # Remove arquivo antigo
        if os.path.exists(old_file_path):
            try:
                os.remove(old_file_path)
            except:
                pass
        
        # Salva novo arquivo
        file_ext = os.path.splitext(file.filename)[1]
        file_name = f"{uuid.uuid4()}{file_ext}"
        file_path = os.path.join(settings.UPLOAD_DIR, "documents", str(document.condo_id), file_name)
        os.makedirs(os.path.dirname(file_path), exist_ok=True)
        
        content = await file.read()
        with open(file_path, "wb") as f:
            f.write(content)
        
        # Atualiza documento
        document.file_path = file_path
        document.file_name = file.filename
        document.file_type = file.content_type
        document.file_size = len(content)
        db.commit()
        db.refresh(document)
        
        # Cria histórico de substituição
        history = DocumentHistory(
            document_id=document.id,
            action="replacement",
            changed_by=current_user_id,
            details=json.dumps({
                "action_type": "replacement",
                "old_file_name": old_file_name,
                "new_file_name": file.filename
            })
        )
        db.add(history)
        db.commit()
        
        create_audit_log(
            db=db,
            action="document_replaced",
            resource_type="document",
            resource_id=document.id,
            user_id=current_user_id,
            request=request
        )
        
        return DocumentController.get_document(db, document_id)
    
    @staticmethod
    def update_document(
        db: Session,
        document_id: int,
        title: Optional[str] = None,
        description: Optional[str] = None,
        category: Optional[str] = None,
        is_public: Optional[bool] = None,
        request: Request = None,
        current_user_id: int = None
    ) -> DocumentResponse:
        """Atualiza um documento."""
        document = db.query(Document).filter(Document.id == document_id).first()
        if not document:
            raise NotFoundError("Documento não encontrado")
        
        changes = {}
        if title is not None and document.title != title:
            changes["title"] = {"old": document.title, "new": title}
            document.title = title
        if description is not None and document.description != description:
            changes["description"] = {"old": document.description, "new": description}
            document.description = description
        if category is not None and document.category != category:
            changes["category"] = {"old": document.category, "new": category}
            document.category = category
        if is_public is not None and document.is_public != is_public:
            changes["is_public"] = {"old": str(document.is_public), "new": str(is_public)}
            document.is_public = is_public
        
        db.commit()
        db.refresh(document)
        
        # Cria histórico para cada mudança
        for field_name, change_data in changes.items():
            history = DocumentHistory(
                document_id=document.id,
                action="update",
                changed_by=current_user_id,
                details=json.dumps({
                    "action_type": "update",
                    "field_name": field_name,
                    "old_value": change_data["old"],
                    "new_value": change_data["new"]
                })
            )
            db.add(history)
        
        db.commit()
        
        if request and current_user_id:
            create_audit_log(
                db=db,
                action="document_updated",
                resource_type="document",
                resource_id=document.id,
                user_id=current_user_id,
                request=request,
                details=changes if changes else None
            )
        
        return DocumentController.get_document(db, document_id)
    
    @staticmethod
    def get_document_history(db: Session, document_id: int) -> list[DocumentHistoryResponse]:
        """Obtém histórico de um documento."""
        document = db.query(Document).filter(Document.id == document_id).first()
        if not document:
            raise NotFoundError("Documento não encontrado")
        
        history = db.query(DocumentHistory).filter(
            DocumentHistory.document_id == document_id
        ).order_by(DocumentHistory.created_at.desc()).all()
        
        # Formata histórico
        result = []
        for h in history:
            history_dict = DocumentHistoryResponse.model_validate(h).model_dump()
            
            # Parse dos detalhes
            if h.details:
                try:
                    details_json = json.loads(h.details)
                    history_dict["field_name"] = details_json.get("field_name")
                    history_dict["old_value"] = details_json.get("old_value")
                    history_dict["new_value"] = details_json.get("new_value")
                except:
                    pass
            
            result.append(DocumentHistoryResponse.model_validate(history_dict))
        
        return result




