"""Testes de autenticação."""
import pytest
from app.services.password_service import PasswordService
from app.services.jwt_service import JWTService


def test_hash_password():
    """Testa hash de senha."""
    password = "test123"
    hashed = PasswordService.hash_password(password)
    assert hashed != password
    assert PasswordService.verify_password(password, hashed)


def test_verify_password():
    """Testa verificação de senha."""
    password = "test123"
    hashed = PasswordService.hash_password(password)
    assert PasswordService.verify_password(password, hashed) is True
    assert PasswordService.verify_password("wrong", hashed) is False


def test_create_access_token():
    """Testa criação de token de acesso."""
    data = {"user_id": 1, "username": "test"}
    token = JWTService.create_access_token(data)
    assert token is not None
    assert isinstance(token, str)


def test_decode_token():
    """Testa decodificação de token."""
    data = {"user_id": 1, "username": "test"}
    token = JWTService.create_access_token(data)
    payload = JWTService.decode_token(token)
    assert payload is not None
    assert payload["user_id"] == 1
    assert payload["username"] == "test"


def test_verify_token():
    """Testa verificação de token."""
    data = {"user_id": 1, "username": "test"}
    token = JWTService.create_access_token(data)
    assert JWTService.verify_token(token) is True
    assert JWTService.verify_token("invalid") is False






