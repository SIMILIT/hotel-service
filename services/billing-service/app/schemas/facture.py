from pydantic import BaseModel, ConfigDict
from datetime import datetime
from decimal import Decimal
from typing import Optional

class FactureCreate(BaseModel):
    idClient: Optional[int] = None
    idReservation: Optional[int] = None
    montant_total: Optional[Decimal] = None
    statut: Optional[str] = "En attente"

class FactureResponse(BaseModel):
    id: int
    idClient: Optional[int] = None
    idReservation: Optional[int] = None
    montant_total: Optional[Decimal] = None
    date_facture: Optional[datetime] = None
    statut: Optional[str] = None
    
    # Nouveaux champs (BFF)
    client_nom_complet: Optional[str] = None
    client_email: Optional[str] = None
    client_telephone: Optional[str] = None
    dateDebut: Optional[str] = None
    dateFin: Optional[str] = None
    numeroChambre: Optional[int] = None
    typeChambre: Optional[str] = None
    services_utilises: Optional[str] = "Aucun service"
    model_config = ConfigDict(from_attributes=True)

class FactureUpdate(BaseModel):
    statut: Optional[str] = None