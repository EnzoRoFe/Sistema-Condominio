"""Schemas Pydantic para validação."""
from app.schemas.condo import CondoCreate, CondoUpdate, CondoResponse, CondoList
from app.schemas.email_config import EmailConfigCreate, EmailConfigUpdate, EmailConfigResponse
from app.schemas.employee import EmployeeCreate, EmployeeUpdate, EmployeeResponse, EmployeeList, EmployeeHistoryResponse
from app.schemas.visitor import VisitorCreate, VisitorUpdate, VisitorResponse, VisitorList
from app.schemas.patrimony import PatrimonyCreate, PatrimonyUpdate, PatrimonyResponse, PatrimonyList, PatrimonyHistoryResponse
from app.schemas.announcement import AnnouncementCreate, AnnouncementUpdate, AnnouncementResponse, AnnouncementList, AnnouncementHistoryResponse, AnnouncementBoardResponse
from app.schemas.event import EventCreate, EventUpdate, EventResponse, EventList
from app.schemas.meeting import MeetingCreate, MeetingUpdate, MeetingResponse, MeetingList, MeetingHistoryResponse
from app.schemas.minutes import MinutesCreate, MinutesUpdate, MinutesResponse, MinutesHistoryResponse
from app.schemas.document import DocumentCreate, DocumentResponse, DocumentList
from app.schemas.audit import AuditLogResponse, AuditLogList

__all__ = [
    "CondoCreate",
    "CondoUpdate",
    "CondoResponse",
    "CondoList",
    "EmailConfigCreate",
    "EmailConfigUpdate",
    "EmailConfigResponse",
    "EmployeeCreate",
    "EmployeeUpdate",
    "EmployeeResponse",
    "EmployeeList",
    "EmployeeHistoryResponse",
    "VisitorCreate",
    "VisitorUpdate",
    "VisitorResponse",
    "VisitorList",
    "PatrimonyCreate",
    "PatrimonyUpdate",
    "PatrimonyResponse",
    "PatrimonyList",
    "PatrimonyHistoryResponse",
    "AnnouncementCreate",
    "AnnouncementUpdate",
    "AnnouncementResponse",
    "AnnouncementList",
    "AnnouncementHistoryResponse",
    "AnnouncementBoardResponse",
    "EventCreate",
    "EventUpdate",
    "EventResponse",
    "EventList",
    "MeetingCreate",
    "MeetingUpdate",
    "MeetingResponse",
    "MeetingList",
    "MeetingHistoryResponse",
    "MinutesCreate",
    "MinutesUpdate",
    "MinutesResponse",
    "MinutesHistoryResponse",
    "DocumentCreate",
    "DocumentResponse",
    "DocumentList",
    "AuditLogResponse",
    "AuditLogList",
]






