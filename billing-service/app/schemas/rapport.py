from pydantic import BaseModel
from typing import Optional


class RapportCreate(BaseModel):
    typeRapport: str
    contenu: Optional[str] = None
    idUtilisateur: int


class RapportResponse(BaseModel):
    idRapport: int
    typeRapport: str
    contenu: Optional[str] = None
    idUtilisateur: int

    class Config:
        from_attributes = True