"""Model de relacionamento grupo-função."""
from sqlalchemy import Column, Integer, ForeignKey, PrimaryKeyConstraint
from sqlalchemy.orm import relationship
from app.database.base import Base


class GroupRole(Base):
    """Model de relacionamento muitos-para-muitos entre grupos e funções."""
    
    __tablename__ = "group_roles"
    __table_args__ = (
        PrimaryKeyConstraint('group_id', 'role_id'),
    )
    
    group_id = Column(Integer, ForeignKey("groups.id", ondelete="CASCADE"), primary_key=True, index=True)
    role_id = Column(Integer, ForeignKey("roles.id", ondelete="CASCADE"), primary_key=True, index=True)
    
    # Relacionamentos
    group = relationship("Group", back_populates="group_roles")
    role = relationship("Role", back_populates="group_roles")
    
    def __repr__(self):
        return f"<GroupRole(group_id={self.group_id}, role_id={self.role_id})>"






