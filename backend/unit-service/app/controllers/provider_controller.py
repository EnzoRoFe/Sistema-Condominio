"""Controller de prestadores."""
from sqlalchemy.orm import Session
from typing import Optional
from fastapi import Request
from app.models import Provider
from app.schemas.provider import ProviderCreate, ProviderUpdate, ProviderResponse, ProviderList
from app.utils.exceptions import NotFoundError
from app.utils.audit import create_audit_log
from math import ceil


class ProviderController:
    """Controller para operações com prestadores."""
    
    @staticmethod
    def create_provider(db: Session, provider_data: ProviderCreate, request: Request, current_user_id: int) -> ProviderResponse:
        """Cria um novo prestador."""
        provider = Provider(**provider_data.dict())
        db.add(provider)
        db.commit()
        db.refresh(provider)
        
        create_audit_log(
            db=db,
            action="provider_created",
            resource_type="provider",
            resource_id=provider.id,
            user_id=current_user_id,
            request=request
        )
        
        return ProviderResponse.model_validate(provider)
    
    @staticmethod
    def get_providers(
        db: Session,
        skip: int = 0,
        limit: int = 10,
        condo_id: Optional[int] = None,
        service_type: Optional[str] = None
    ) -> ProviderList:
        """Lista prestadores com paginação."""
        query = db.query(Provider)
        
        if condo_id is not None:
            query = query.filter(Provider.condo_id == condo_id)
        
        if service_type:
            query = query.filter(Provider.service_type == service_type)
        
        total = query.count()
        providers = query.offset(skip).limit(limit).all()
        
        # Informações de condomínio serão preenchidas pelo frontend
        items = []
        for p in providers:
            provider_dict = ProviderResponse.model_validate(p).model_dump()
            provider_dict["condo_name"] = None
            items.append(ProviderResponse.model_validate(provider_dict))
        
        return ProviderList(
            items=items,
            total=total,
            page=skip // limit + 1 if limit > 0 else 1,
            size=limit,
            pages=ceil(total / limit) if limit > 0 else 1
        )
    
    @staticmethod
    def get_provider(db: Session, provider_id: int) -> ProviderResponse:
        """Obtém um prestador por ID."""
        provider = db.query(Provider).filter(Provider.id == provider_id).first()
        if not provider:
            raise NotFoundError("Prestador não encontrado")
        
        provider_dict = ProviderResponse.model_validate(provider).model_dump()
        provider_dict["condo_name"] = None
        return ProviderResponse.model_validate(provider_dict)
    
    @staticmethod
    def update_provider(
        db: Session,
        provider_id: int,
        provider_data: ProviderUpdate,
        request: Request,
        current_user_id: int
    ) -> ProviderResponse:
        """Atualiza um prestador."""
        provider = db.query(Provider).filter(Provider.id == provider_id).first()
        if not provider:
            raise NotFoundError("Prestador não encontrado")
        
        old_data = {
            "name": provider.name,
            "cnpj_cpf": provider.cnpj_cpf,
            "phone": provider.phone,
            "service_type": provider.service_type,
            "is_active": provider.is_active,
        }
        
        # Atualiza campos
        if provider_data.name is not None:
            provider.name = provider_data.name
        if provider_data.cnpj_cpf is not None:
            provider.cnpj_cpf = provider_data.cnpj_cpf
        if provider_data.contact_name is not None:
            provider.contact_name = provider_data.contact_name
        if provider_data.phone is not None:
            provider.phone = provider_data.phone
        if provider_data.email is not None:
            provider.email = provider_data.email
        if provider_data.address is not None:
            provider.address = provider_data.address
        if provider_data.service_type is not None:
            provider.service_type = provider_data.service_type
        if provider_data.is_active is not None:
            provider.is_active = provider_data.is_active
        
        db.commit()
        db.refresh(provider)
        
        # Cria log de auditoria
        details = {}
        for field, old_value in old_data.items():
            new_value = getattr(provider, field)
            if old_value != new_value:
                details[field] = {"old": str(old_value) if old_value else None, "new": str(new_value) if new_value else None}
        
        create_audit_log(
            db=db,
            action="provider_updated",
            resource_type="provider",
            resource_id=provider.id,
            user_id=current_user_id,
            request=request,
            details=details if details else None
        )
        
        return ProviderController.get_provider(db, provider_id)




