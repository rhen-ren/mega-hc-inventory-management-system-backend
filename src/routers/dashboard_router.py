from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from src.dependency import get_current_user, get_db
from src.schemas.dashboard_schema import DashboardSummary
from src.services import dashboard_service

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get(
    "/summary",
    response_model=DashboardSummary,
    dependencies=[Depends(get_current_user)],
)
def get_dashboard_summary(db: Session = Depends(get_db)) -> DashboardSummary:
    return dashboard_service.get_dashboard_summary(db)
