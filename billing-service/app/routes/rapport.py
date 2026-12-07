from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.rapport import Rapport
from app.schemas.rapport import RapportCreate, RapportResponse

router = APIRouter(prefix="/rapports", tags=["Rapports"])


@router.post("/", response_model=RapportResponse)
def create_rapport(data: RapportCreate, db: Session = Depends(get_db)):
    rapport = Rapport(
        typeRapport=data.typeRapport,
        contenu=data.contenu,
        idUtilisateur=data.idUtilisateur
    )

    db.add(rapport)
    db.commit()
    db.refresh(rapport)

    return rapport


@router.get("/", response_model=list[RapportResponse])
def get_rapports(db: Session = Depends(get_db)):
    return db.query(Rapport).all()


@router.get("/{rapport_id}", response_model=RapportResponse)
def get_rapport(rapport_id: int, db: Session = Depends(get_db)):
    rapport = db.query(Rapport).filter(
        Rapport.idRapport == rapport_id
    ).first()

    if rapport is None:
        raise HTTPException(status_code=404, detail="Rapport introuvable")

    return rapport