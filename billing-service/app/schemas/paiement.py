from datetime import datetime
from decimal import Decimal
from typing import Literal, Optional
from pydantic import BaseModel, ConfigDict


class PaiementCreate(BaseModel):
    id_facture: int
    montant: Decimal
    methode: Literal["Carte", "Espèces", "PayPal"] = "Carte"
    statut: Literal["Réussi", "Échoué", "En attente"] = "En attente"


class PaiementResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    id_facture: int
    montant: Decimal
    methode: str
    statut: str
    date_paiement: Optional[datetime] = None