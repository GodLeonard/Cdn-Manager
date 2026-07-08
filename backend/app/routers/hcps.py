from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import HCP
from ..schemas import HCPOut

router = APIRouter(prefix="/api/hcps", tags=["hcps"])


@router.get("", response_model=list[HCPOut])
def list_hcps(db: Session = Depends(get_db)):
    return db.query(HCP).order_by(HCP.name).all()
