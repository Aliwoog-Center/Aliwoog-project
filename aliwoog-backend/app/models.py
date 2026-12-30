from datetime import datetime, timezone
from sqlalchemy import Boolean, Column, DateTime, Float, Integer, String, Text
from app.database import Base


def utc_now():
    return datetime.now(timezone.utc)


class Oeuvre(Base):
    __tablename__ = "oeuvres"

    id = Column(Integer, primary_key=True, index=True)
    ref = Column(String(32), unique=True, index=True, nullable=False)
    titre = Column(String(160), nullable=False)
    collection = Column(String(100), index=True, nullable=False)
    dimensions = Column(String(80), nullable=True)
    materiaux = Column(String(255), nullable=True)
    description = Column(Text, nullable=True)
    prix = Column(Float, nullable=True)
    statut = Column(String(32), default="disponible", index=True, nullable=False)
    image_url = Column(String(500), nullable=True)
    featured = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime, default=utc_now, nullable=False)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now, nullable=False)