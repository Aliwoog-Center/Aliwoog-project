from urllib.parse import quote
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.config import settings
from app.database import get_db
from app.models import Oeuvre
from app.schemas import OeuvreResponse

router = APIRouter(prefix="/api/oeuvres", tags=["Œuvres"])


def build_whatsapp_url(oeuvre: Oeuvre) -> str:
    message = (
        f"Bonjour Marie-Pierre, je vous contacte depuis le site ALIWOOG atelier. "
        f"Je suis intéressé(e) par l'œuvre : {oeuvre.titre} "
        f"(Réf : {oeuvre.ref} — Collection : {oeuvre.collection}). "
        f"Pouvez-vous me donner plus d'informations / les modalités de commande ?"
    )
    return f"https://wa.me/{settings.whatsapp_phone}?text={quote(message)}"


def serialize_oeuvre(oeuvre: Oeuvre) -> OeuvreResponse:
    data = OeuvreResponse.model_validate(
        {
            **oeuvre.__dict__,
            "whatsapp_url": build_whatsapp_url(oeuvre),
        }
    )
    return data


@router.get("", response_model=List[OeuvreResponse])
def list_oeuvres(
    collection: Optional[str] = Query(None),
    statut: Optional[str] = Query(None),
    featured: Optional[bool] = Query(None),
    q: Optional[str] = Query(None, description="Recherche par titre, référence ou matériau"),
    db: Session = Depends(get_db),
):
    query = db.query(Oeuvre)
    if collection:
        query = query.filter(Oeuvre.collection == collection)
    if statut:
        query = query.filter(Oeuvre.statut == statut)
    if featured is not None:
        query = query.filter(Oeuvre.featured == featured)
    if q:
        pattern = f"%{q.strip()}%"
        query = query.filter(
            (Oeuvre.titre.ilike(pattern))
            | (Oeuvre.ref.ilike(pattern))
            | (Oeuvre.materiaux.ilike(pattern))
        )

    oeuvres = query.order_by(Oeuvre.featured.desc(), Oeuvre.id.desc()).all()
    return [serialize_oeuvre(item) for item in oeuvres]


@router.get("/{oeuvre_id}", response_model=OeuvreResponse)
def get_oeuvre(oeuvre_id: int, db: Session = Depends(get_db)):
    oeuvre = db.query(Oeuvre).filter(Oeuvre.id == oeuvre_id).first()
    if not oeuvre:
        raise HTTPException(status_code=404, detail="Œuvre introuvable")
    return serialize_oeuvre(oeuvre)