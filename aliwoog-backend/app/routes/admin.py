from io import BytesIO
from pathlib import Path
from uuid import uuid4
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from PIL import Image
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.auth import create_access_token, require_admin, verify_admin_credentials
from app.database import get_db
from app.models import Oeuvre
from app.routes.oeuvres import serialize_oeuvre
from app.schemas import LoginRequest, OeuvreCreate, OeuvreResponse, OeuvreUpdate, StatutUpdate, TokenResponse

router = APIRouter(prefix="/api/admin", tags=["Admin"], dependencies=[Depends(require_admin)])
auth_router = APIRouter(prefix="/api/admin", tags=["Admin Auth"])

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


@auth_router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest):
    if not verify_admin_credentials(payload.username, payload.password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Identifiants incorrects")
    token = create_access_token(payload.username)
    return TokenResponse(access_token=token)


@router.post("/upload", response_model=dict)
async def upload_image(file: UploadFile = File(...)):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Le fichier doit être une image")

    raw_bytes = await file.read()
    try:
        img = Image.open(BytesIO(raw_bytes))
        if img.mode in ("RGBA", "P"):
            img = img.convert("RGB")
        img.thumbnail((1600, 1600))
        filename = f"{uuid4().hex}.webp"
        out_path = UPLOAD_DIR / filename
        img.save(out_path, format="WEBP", quality=85, optimize=True)
    except Exception:
        raise HTTPException(status_code=400, detail="Impossible de traiter l'image")

    return {"image_url": f"/uploads/{filename}"}


@router.post("/oeuvres", response_model=OeuvreResponse, status_code=status.HTTP_201_CREATED)
def create_oeuvre(payload: OeuvreCreate, db: Session = Depends(get_db)):
    oeuvre = Oeuvre(**payload.model_dump())
    db.add(oeuvre)
    try:
        db.commit()
        db.refresh(oeuvre)
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Une œuvre avec cette référence existe déjà")
    return serialize_oeuvre(oeuvre)


@router.put("/oeuvres/{oeuvre_id}", response_model=OeuvreResponse)
def update_oeuvre(oeuvre_id: int, payload: OeuvreUpdate, db: Session = Depends(get_db)):
    oeuvre = db.query(Oeuvre).filter(Oeuvre.id == oeuvre_id).first()
    if not oeuvre:
        raise HTTPException(status_code=404, detail="Œuvre introuvable")

    updates = payload.model_dump(exclude_unset=True)
    for field, value in updates.items():
        setattr(oeuvre, field, value)

    try:
        db.commit()
        db.refresh(oeuvre)
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Référence déjà utilisée par une autre œuvre")
    return serialize_oeuvre(oeuvre)


@router.patch("/oeuvres/{oeuvre_id}/statut", response_model=OeuvreResponse)
def update_statut(oeuvre_id: int, payload: StatutUpdate, db: Session = Depends(get_db)):
    oeuvre = db.query(Oeuvre).filter(Oeuvre.id == oeuvre_id).first()
    if not oeuvre:
        raise HTTPException(status_code=404, detail="Œuvre introuvable")
    oeuvre.statut = payload.statut
    db.commit()
    db.refresh(oeuvre)
    return serialize_oeuvre(oeuvre)


@router.delete("/oeuvres/{oeuvre_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_oeuvre(oeuvre_id: int, db: Session = Depends(get_db)):
    oeuvre = db.query(Oeuvre).filter(Oeuvre.id == oeuvre_id).first()
    if not oeuvre:
        raise HTTPException(status_code=404, detail="Œuvre introuvable")
    db.delete(oeuvre)
    db.commit()
    return None