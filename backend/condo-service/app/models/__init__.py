"""Models do banco de dados."""
from app.models.condo import Condo
from app.models.email_config import EmailConfig
from app.models.employee import Employee, EmployeeHistory
from app.models.visitor import Visitor
from app.models.patrimony import Patrimony, PatrimonyHistory
from app.models.announcement import Announcement, AnnouncementHistory, AnnouncementBoard
from app.models.event import Event
from app.models.meeting import Meeting, MeetingHistory
from app.models.minutes import Minutes, MinutesHistory
from app.models.document import Document, DocumentHistory
from app.models.audit_log import AuditLog

__all__ = [
    "Condo",
    "EmailConfig",
    "Employee",
    "EmployeeHistory",
    "Visitor",
    "Patrimony",
    "PatrimonyHistory",
    "Announcement",
    "AnnouncementHistory",
    "AnnouncementBoard",
    "Event",
    "Meeting",
    "MeetingHistory",
    "Minutes",
    "MinutesHistory",
    "Document",
    "DocumentHistory",
    "AuditLog",
]




