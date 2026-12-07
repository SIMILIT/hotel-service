
from sqlalchemy import Column, Integer, Numeric, DateTime, Enum, ForeignKey, text
from app.database import Base


class Paiement(Base):
    __tablename__ = "paiement"

    id = Column(Integer, primary_key=True, autoincrement=True)

    id_facture = Column(
        Integer,
        ForeignKey("facture.id"),
        nullable=True
    )

    montant = Column(Numeric(10, 2), nullable=True)

    methode = Column(
        Enum("Carte", "Espèces", "PayPal"),
        nullable=True
    )

    date_paiement = Column(
        DateTime,
        server_default=text("CURRENT_TIMESTAMP")
    )

    statut = Column(
        Enum("Réussi", "Échoué", "En attente"),
        server_default=text("'En attente'")
    )

