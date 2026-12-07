from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
import httpx
from typing import Optional
from app.database import get_db
from app.models.facture import Facture
from datetime import datetime, timedelta
from app.models.paiement import Paiement

router = APIRouter(prefix="/rapports", tags=["Rapports"])
CORE_SERVICE_URL = "http://core-service:8000/api"

@router.get("/financial")
def get_financial_data(
    start_date: Optional[str] = Query(None),
    end_date: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    query = db.query(Facture).filter(Facture.statut == "Payée")
    
    if start_date:
        query = query.filter(Facture.date_facture >= start_date)
    if end_date:
        query = query.filter(Facture.date_facture <= f"{end_date} 23:59:59")

    factures = query.all()
    
    data_par_mois = {}
    for f in factures:
        if f.date_facture:
            mois = f.date_facture.strftime("%Y-%m")
            if mois not in data_par_mois:
                data_par_mois[mois] = 0
            data_par_mois[mois] += float(f.montant_total)

    result = []
    for mois, revenus in data_par_mois.items():
        result.append({
            "mois": mois,
            "revenus": revenus,
            "depenses": 0,
            "rentabilite": revenus
        })
    return sorted(result, key=lambda x: x["mois"])

@router.get("/occupation")
def get_occupation_data():
    try:
        # Augmentation du timeout à 10 secondes
        with httpx.Client(timeout=10.0) as client:
            res = client.get(f"{CORE_SERVICE_URL}/chambres")
            if res.status_code == 200:
                chambres = res.json()
                counts = {}
                for ch in chambres:
                    type_ch = ch.get("typeChambre", "Inconnu")
                    counts[type_ch] = counts.get(type_ch, 0) + 1
                
                return [{"typeChambre": k, "count": v} for k, v in counts.items()]
            else:
                print(f"⚠️ Erreur CoreService (occupation): Status {res.status_code}")
    except Exception as e:
        print(f"⚠️ Erreur CoreService (occupation): {e}")
    return []

@router.get("/service-usage")
def get_service_usage():
    try:
        with httpx.Client(timeout=10.0) as client:
            res = client.get(f"{CORE_SERVICE_URL}/services")
            if res.status_code == 200:
                services = res.json()
                # On renvoie chaque service avec un faux count pour l'affichage
                return [{"nomService": srv.get("nomService", "Inconnu"), "count": 10} for srv in services]
            else:
                print(f"⚠️ Erreur CoreService (services): Status {res.status_code}")
    except Exception as e:
        print(f"⚠️ Erreur CoreService (services): {e}")
    return []

# 👇 NOUVELLE ROUTE POUR LES REVENUS DU DASHBOARD
@router.get("/dashboard-revenues")
def get_dashboard_revenues(db: Session = Depends(get_db)):
    today = datetime.now().date()
    start_of_month = today.replace(day=1)

    # 1. Revenu quotidien (Somme des paiements réussis aujourd'hui)
    daily = db.query(func.sum(Paiement.montant)).filter(
        func.date(Paiement.date_paiement) == today,
        Paiement.statut == "Réussi"
    ).scalar() or 0.0

    # 2. Revenu mensuel (Somme des paiements réussis ce mois-ci)
    monthly = db.query(func.sum(Paiement.montant)).filter(
        func.date(Paiement.date_paiement) >= start_of_month,
        Paiement.statut == "Réussi"
    ).scalar() or 0.0

    # 3. Données pour le graphique (7 derniers jours)
    chart_data = []
    for i in range(6, -1, -1):
        day = today - timedelta(days=i)
        day_rev = db.query(func.sum(Paiement.montant)).filter(
            func.date(Paiement.date_paiement) == day,
            Paiement.statut == "Réussi"
        ).scalar() or 0.0
        chart_data.append({"date": day.strftime("%Y-%m-%d"), "revenue": float(day_rev)})

    return {
        "quotidien": float(daily),
        "mensuel": float(monthly),
        "chart": chart_data
    }