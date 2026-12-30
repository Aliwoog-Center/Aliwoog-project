from datetime import datetime
from typing import Literal, Optional
from pydantic import BaseModel, ConfigDict, Field

StatutOeuvre = Literal["disponible", "sur_commande", "vendue"]


class LoginRequest(BaseModel):
    username: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class OeuvreBase(BaseModel):
    ref: str = Field(..., min_length=2, max_length=32)
    titre: str = Field(..., min_length=2, max_length=160)
    collection: str = Field(..., min_length=2, max_length=100)
    dimensions: Optional[str] = Field(None, max_length=80)
    materiaux: Optional[str] = Field(None, max_length=255)
    description: Optional[str] = None
    prix: Optional[float] = Field(None, ge=0)
    statut: StatutOeuvre = "disponible"
    image_url: Optional[str] = Field(None, max_length=500)
    featured: bool = False


class OeuvreCreate(OeuvreBase):
    pass


class OeuvreUpdate(BaseModel):
    ref: Optional[str] = Field(None, min_length=2, max_length=32)
    titre: Optional[str] = Field(None, min_length=2, max_length=160)
    collection: Optional[str] = Field(None, min_length=2, max_length=100)
    dimensions: Optional[str] = Field(None, max_length=80)
    materiaux: Optional[str] = Field(None, max_length=255)
    description: Optional[str] = None
    prix: Optional[float] = Field(None, ge=0)
    statut: Optional[StatutOeuvre] = None
    image_url: Optional[str] = Field(None, max_length=500)
    featured: Optional[bool] = None


class StatutUpdate(BaseModel):
    statut: StatutOeuvre


class OeuvreResponse(OeuvreBase):
    id: int
    whatsapp_url: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)