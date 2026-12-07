
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.facture import Facture
from app.schemas.facture import FactureCreate, FactureResponse

router = APIRouter(prefix="/factures", tags=["Factures"])


@router.get("/", response_model=list[FactureResponse])
def get_factures(db: Session = Depends(get_db)):
    return db.query(Facture).all()


@router.get("/{facture_id}", response_model=FactureResponse)
def get_facture(facture_id: int, db: Session = Depends(get_db)):
    facture = db.query(Facture).filter(
        Facture.id == facture_id
    ).first()

    if not facture:
        raise HTTPException(status_code=404, detail="Facture introuvable")

    return facture


@router.post("/", response_model=FactureResponse, status_code=201)
def create_facture(data: FactureCreate, db: Session = Depends(get_db)):
    facture = Facture(**data.model_dump())

    db.add(facture)
    db.commit()
    db.refresh(facture)

    return facture

from app.schemas.facture import FactureUpdate


@router.put("/{facture_id}")
def update_facture(
    facture_id: int,
    data: FactureUpdate,
    db: Session = Depends(get_db)
):
    facture = db.query(Facture).filter(
        Facture.id == facture_id
    ).first()

    if not facture:
        raise HTTPException(
            status_code=404,
            detail="Facture introuvable"
        )

    if data.statut is not None:
        facture.statut = data.statut

    db.commit()
    db.refresh(facture)

    return facture
