"""Base para models."""
from sqlalchemy.ext.declarative import declarative_base

# Base única para todos os models
Base = declarative_base()

__all__ = ["Base"]

