"""Testes de usuários."""
import pytest
from app.models import User
from app.schemas.user import UserCreate
from app.controllers.user_controller import UserController
from app.services.password_service import PasswordService


def test_create_user(db):
    """Testa criação de usuário."""
    user_data = UserCreate(
        username="testuser",
        email="test@example.com",
        password="test123",
        full_name="Test User"
    )
    
    # Simula request
    class MockRequest:
        pass
    
    request = MockRequest()
    
    user = UserController.create_user(db, user_data, request, 1)
    assert user.username == "testuser"
    assert user.email == "test@example.com"
    assert user.full_name == "Test User"


def test_get_user(db):
    """Testa obtenção de usuário."""
    # Cria usuário
    user = User(
        username="testuser",
        email="test@example.com",
        password_hash=PasswordService.hash_password("test123"),
        full_name="Test User"
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    
    # Busca usuário
    found_user = UserController.get_user(db, user.id)
    assert found_user.id == user.id
    assert found_user.username == "testuser"






