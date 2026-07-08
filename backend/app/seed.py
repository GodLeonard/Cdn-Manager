"""Seed a handful of HCPs so the app is usable out of the box."""

from sqlalchemy.orm import Session

from .models import HCP

SEED_HCPS = [
    dict(name="Dr. Sarah Chen", specialty="Cardiology", organization="St. Mary's Hospital",
         email="s.chen@stmarys.org", phone="+1-555-0101"),
    dict(name="Dr. Rajesh Patel", specialty="Oncology", organization="City Cancer Center",
         email="r.patel@citycancer.org", phone="+1-555-0102"),
    dict(name="Dr. Emily Rodriguez", specialty="Endocrinology", organization="Downtown Medical Group",
         email="e.rodriguez@dmg.com", phone="+1-555-0103"),
    dict(name="Dr. Michael Okafor", specialty="Neurology", organization="Riverside Clinic",
         email="m.okafor@riverside.org", phone="+1-555-0104"),
    dict(name="Dr. Anita Sharma", specialty="Pediatrics", organization="Sunrise Children's Hospital",
         email="a.sharma@sunrise.org", phone="+1-555-0105"),
    dict(name="Dr. James Wilson", specialty="Cardiology", organization="Heart & Vascular Institute",
         email="j.wilson@hvi.org", phone="+1-555-0106"),
]


def seed_hcps(db: Session) -> None:
    if db.query(HCP).first() is not None:
        return
    db.add_all(HCP(**data) for data in SEED_HCPS)
    db.commit()
