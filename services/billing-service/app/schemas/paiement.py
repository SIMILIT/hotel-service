from datetime import datetime
from decimal import Decimal
from typing import Optional
from pydantic import BaseModel, ConfigDict

class PaiementCreate(BaseModel):
    id_facture: int
    montant: Decimal
    # 👇 On accepte n'importe quelle chaîne (Carte, Espèces, PayPal)
    methode: str = "Carte" 
    statut: str = "Réussi"

class PaiementResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    id_facture: Optional[int] = None
    montant: Optional[Decimal] = None
    methode: Optional[str] = None
    statut: Optional[str] = None
    date_paiement: Optional[datetime] = None
    client_nom: Optional[str] = None