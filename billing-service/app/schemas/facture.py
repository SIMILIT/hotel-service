
from pydantic import BaseModel, ConfigDict
from datetime import datetime
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel
from typing import Optional, Literal


class FactureCreate(BaseModel):
    idClient: Optional[int] = None
    idReservation: Optional[int] = None
    montant_total: Optional[Decimal] = None


class FactureResponse(BaseModel):
    id: int
    idClient: Optional[int]
    idReservation: Optional[int]
    montant_total: Optional[Decimal]
    date_facture: Optional[datetime]
    statut: Optional[str]

    model_config = ConfigDict(from_attributes=True)
class FactureUpdate(BaseModel):
    statut: Optional[
        Literal["En attente", "Payée", "Annulée"]
    ] = None
