"""Model de relacionamento usuário-grupo."""
from sqlalchemy import Column, Integer, DateTime, ForeignKey, PrimaryKeyConstraint
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.base import Base


class UserGroup(Base):
    """Model de relacionamento muitos-para-muitos entre usuários e grupos."""
    
    __tablename__ = "user_groups"
    __table_args__ = (
        PrimaryKeyConstraint('user_id', 'group_id'),
    )
    
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), primary_key=True, index=True)
    group_id = Column(Integer, ForeignKey("groups.id", ondelete="CASCADE"), primary_key=True, index=True)
    assigned_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    
    # Relacionamentos
    user = relationship("User", back_populates="user_groups")
    group = relationship("Group", back_populates="user_groups")
    
    def __repr__(self):
        return f"<UserGroup(user_id={self.user_id}, group_id={self.group_id})>"






