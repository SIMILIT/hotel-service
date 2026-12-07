import httpx
import time
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.facture import Facture
from app.schemas.facture import FactureCreate, FactureResponse

router = APIRouter(prefix="/factures", tags=["Factures"])

AUTH_SERVICE_URL = "http://auth-service:8000/api"
CORE_SERVICE_URL = "http://core-service:8000/api"

# 👇 CACHE EN MÉMOIRE (évite de refaire les appels HTTP à chaque requête)
_cache = {
    "clients": {},
    "reservations": {},
    "last_update": 0
}
CACHE_TTL = 60  # secondes


def fetch_all_data():
    """Récupère TOUS les clients et réservations en 1 appel chacun (avec cache)."""
    global _cache
    now = time.time()
    
    # Si le cache est encore valide, on le retourne (aucun appel HTTP !)
    if now - _cache["last_update"] < CACHE_TTL and _cache["clients"]:
        return _cache["clients"], _cache["reservations"]
    
    clients_dict = {}
    reservations_dict = {}
    
    with httpx.Client(timeout=10.0) as client:
        # 1 seul appel pour TOUS les clients
        try:
            res = client.get(f"{AUTH_SERVICE_URL}/clients")
            if res.status_code == 200:
                for c in res.json():
                    clients_dict[c["idClient"]] = c
        except Exception as e:
            print(f"⚠️ Erreur AuthService: {e}")
        
        # 1 seul appel pour TOUTES les réservations
        try:
            res = client.get(f"{CORE_SERVICE_URL}/admin/reservations")
            if res.status_code == 200:
                for r in res.json():
                    r_data = r.get("reservation", r)
                    reservations_dict[r_data["idReservation"]] = r_data
        except Exception as e:
            print(f"⚠️ Erreur CoreService: {e}")
    
    # Mise à jour du cache
    if clients_dict or reservations_dict:
        _cache = {
            "clients": clients_dict,
            "reservations": reservations_dict,
            "last_update": now
        }
    
    return clients_dict, reservations_dict


@router.get("/", response_model=list[FactureResponse])
def get_factures(db: Session = Depends(get_db)):
    try:
        factures = db.query(Facture).all()
        if not factures:
            return []
        
        # 👇 2 appels HTTP maximum (au lieu de 2*N appels)
        clients_dict, reservations_dict = fetch_all_data()
        
        result = []
        for f in factures:
            client = clients_dict.get(f.idClient) or {}
            reservation = reservations_dict.get(f.idReservation) or {}
            
            # 👇 Extraction des infos de la chambre depuis l'objet réservation
            chambre_info = reservation.get("chambre", {})
            num_chambre = chambre_info.get("numeroChambre") or reservation.get("numeroChambre") or None
            type_chambre = chambre_info.get("typeChambre", "Chambre")
            
            client_nom = f"{client.get('nom', '')} {client.get('prenom', '')}".strip() or f"Client #{f.idClient}"
            
            result.append({
                "id": f.id,
                "idClient": f.idClient,
                "idReservation": f.idReservation,
                "montant_total": f.montant_total,
                "date_facture": f.date_facture,
                "statut": f.statut,
                "client_nom_complet": client_nom,
                "client_email": client.get("email", "Email inconnu"),
                "client_telephone": client.get("telephone", "Téléphone inconnu"),
                "dateDebut": reservation.get("dateDebut", "Date inconnue"),
                "dateFin": reservation.get("dateFin", "Date inconnue"),
                # 👇 Ajout des champs pour la facture
                "numeroChambre": num_chambre,
                "typeChambre": type_chambre,
                "services_utilises": "Voir détails"
            })
        
        return result
    except Exception as e:
        print(f"❌ ERREUR FATALE get_factures: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{facture_id}", response_model=FactureResponse)
def get_facture(facture_id: int, db: Session = Depends(get_db)):
    facture = db.query(Facture).filter(Facture.id == facture_id).first()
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

@router.put("/{facture_id}")
def update_facture(
    facture_id: int,
    data: FactureCreate,
    db: Session = Depends(get_db)
):
    facture = db.query(Facture).filter(Facture.id == facture_id).first()
    if not facture:
        raise HTTPException(status_code=404, detail="Facture introuvable")

    if data.statut is not None:
        facture.statut = data.statut

    db.commit()
    db.refresh(facture)
    return facture

@router.delete("/{facture_id}")
def delete_facture(facture_id: int, db: Session = Depends(get_db)):
    facture = db.query(Facture).filter(Facture.id == facture_id).first()
    if not facture:
        raise HTTPException(status_code=404, detail="Facture introuvable")
    
    db.delete(facture)
    db.commit()
    return {"message": "Facture supprimée avec succès"}