"""Controllers da aplicação."""
from app.controllers.auth_controller import AuthController
from app.controllers.user_controller import UserController
from app.controllers.group_controller import GroupController
from app.controllers.role_controller import RoleController
from app.controllers.permission_controller import PermissionController
from app.controllers.audit_controller import AuditController

__all__ = [
    "AuthController",
    "UserController",
    "GroupController",
    "RoleController",
    "PermissionController",
    "AuditController",
]






