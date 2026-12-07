
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.paiement import Paiement
from app.models.facture import Facture
from app.schemas.paiement import PaiementCreate, PaiementResponse
from app.services.rabbitmq_service import publish_event

router = APIRouter(prefix="/paiements", tags=["Paiements"])


@router.get("/", response_model=list[PaiementResponse])
def get_paiements(db: Session = Depends(get_db)):
    return db.query(Paiement).all()


@router.get("/{paiement_id}", response_model=PaiementResponse)
def get_paiement(paiement_id: int, db: Session = Depends(get_db)):
    paiement = db.query(Paiement).filter(
        Paiement.id == paiement_id
    ).first()

    if not paiement:
        raise HTTPException(
            status_code=404,
            detail="Paiement introuvable"
        )

    return paiement


@router.post("/", response_model=PaiementResponse, status_code=201)
async def create_paiement(
    data: PaiementCreate,
    db: Session = Depends(get_db)
):
    # Vérifier que la facture existe
    facture = db.query(Facture).filter(
        Facture.id == data.id_facture
    ).first()

    if not facture:
        raise HTTPException(
            status_code=404,
            detail="Facture introuvable"
        )

    # Créer le paiement
    paiement = Paiement(**data.model_dump())

    # Mettre à jour la facture si paiement réussi
    if data.statut == "Réussi":
        facture.statut = "Payée"

    db.add(paiement)

    try:
        db.commit()
        db.refresh(paiement)

    except Exception:
        db.rollback()
        raise

    # Préparer l'événement RabbitMQ
    event_data = {
        "paiement_id": paiement.id,
        "facture_id": paiement.id_facture,
        "montant": float(paiement.montant),
        "methode": paiement.methode,
        "statut": paiement.statut
    }

    if paiement.statut == "Réussi":
        await publish_event("payment.completed", event_data)

    elif paiement.statut == "Échoué":
        await publish_event("payment.failed", event_data)

    return paiement
