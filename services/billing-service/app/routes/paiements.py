import httpx
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.paiement import Paiement
from app.models.facture import Facture
from app.schemas.paiement import PaiementCreate, PaiementResponse
from app.services.rabbitmq_service import publish_event

# 👇 LA LIGNE MANQUANTE ÉTAIT ICI
router = APIRouter(prefix="/paiements", tags=["Paiements"])

AUTH_SERVICE_URL = "http://auth-service:8000/api"

@router.get("/", response_model=list[PaiementResponse])
def get_paiements(db: Session = Depends(get_db)):
    try:
        paiements = db.query(Paiement).all()
        result = []
        
        with httpx.Client(timeout=5.0) as client:
            for p in paiements:
                client_nom = "Client inconnu"
                try:
                    facture = db.query(Facture).filter(Facture.id == p.id_facture).first()
                    if facture and facture.idClient:
                        res = client.get(f"{AUTH_SERVICE_URL}/clients/{facture.idClient}")
                        if res.status_code == 200:
                            c_data = res.json()
                            client_nom = f"{c_data.get('nom', '')} {c_data.get('prenom', '')}".strip()
                except Exception as e:
                    print(f"⚠️ Erreur AuthService (paiement): {e}")
                    
                result.append({
                    "id": p.id,
                    "id_facture": p.id_facture,
                    "montant": p.montant,
                    "methode": p.methode,
                    "statut": p.statut,
                    "date_paiement": p.date_paiement,
                    "client_nom": client_nom
                })
                
        return result
    except Exception as e:
        print(f"❌ ERREUR FATALE get_paiements: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{paiement_id}", response_model=PaiementResponse)
def get_paiement(paiement_id: int, db: Session = Depends(get_db)):
    paiement = db.query(Paiement).filter(Paiement.id == paiement_id).first()
    if not paiement:
        raise HTTPException(status_code=404, detail="Paiement introuvable")
    return paiement

@router.post("/", response_model=PaiementResponse, status_code=201)
async def create_paiement(
    data: PaiementCreate,
    db: Session = Depends(get_db)
):
    try:
        # Vérifier que la facture existe
        facture = db.query(Facture).filter(Facture.id == data.id_facture).first()
        if not facture:
            raise HTTPException(status_code=404, detail="Facture introuvable")

        # Créer le paiement
        paiement = Paiement(**data.model_dump())

        # Mettre à jour la facture si paiement réussi
        if data.statut == "Réussi":
            facture.statut = "Payée"

        db.add(paiement)
        db.commit()
        db.refresh(paiement)

        # Préparer l'événement RabbitMQ
        event_data = {
            "paiement_id": paiement.id,
            "facture_id": paiement.id_facture,
            "idReservation": facture.idReservation,
            "montant": float(paiement.montant),
            "methode": paiement.methode,
            "statut": paiement.statut
        }

        # On isole l'envoi RabbitMQ pour ne pas faire planter le paiement si RabbitMQ bug
        try:
            if paiement.statut == "Réussi":
                print(f"🔍 PAYLOAD ENVOYÉ À RABBITMQ : {event_data}")
                await publish_event("payment.completed", event_data)
            elif paiement.statut == "Échoué":
                await publish_event("payment.failed", event_data)
        except Exception as e:
            print(f"⚠️ Erreur RabbitMQ (paiement validé quand même) : {e}")

        return paiement

    except Exception as e:
        db.rollback()
        print(f"❌ ERREUR FATALE create_paiement: {e}")
        raise HTTPException(status_code=500, detail=str(e))