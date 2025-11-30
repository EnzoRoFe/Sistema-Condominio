"""Model de relacionamento função-permissão."""
from sqlalchemy import Column, Integer, ForeignKey, PrimaryKeyConstraint
from sqlalchemy.orm import relationship
from app.database.base import Base


class RolePermission(Base):
    """Model de relacionamento muitos-para-muitos entre funções e permissões."""
    
    __tablename__ = "role_permissions"
    __table_args__ = (
        PrimaryKeyConstraint('role_id', 'permission_id'),
    )
    
    role_id = Column(Integer, ForeignKey("roles.id", ondelete="CASCADE"), primary_key=True, index=True)
    permission_id = Column(Integer, ForeignKey("permissions.id", ondelete="CASCADE"), primary_key=True, index=True)
    
    # Relacionamentos
    role = relationship("Role", back_populates="role_permissions")
    permission = relationship("Permission", back_populates="role_permissions")
    
    def __repr__(self):
        return f"<RolePermission(role_id={self.role_id}, permission_id={self.permission_id})>"






