"""Controllers da aplicação."""
from app.controllers.condo_controller import CondoController
from app.controllers.email_config_controller import EmailConfigController
from app.controllers.employee_controller import EmployeeController
from app.controllers.visitor_controller import VisitorController
from app.controllers.patrimony_controller import PatrimonyController
from app.controllers.announcement_controller import AnnouncementController
from app.controllers.event_controller import EventController
from app.controllers.meeting_controller import MeetingController
from app.controllers.minutes_controller import MinutesController
from app.controllers.document_controller import DocumentController
from app.controllers.audit_controller import AuditController

__all__ = [
    "CondoController",
    "EmailConfigController",
    "EmployeeController",
    "VisitorController",
    "PatrimonyController",
    "AnnouncementController",
    "EventController",
    "MeetingController",
    "MinutesController",
    "DocumentController",
    "AuditController",
]






