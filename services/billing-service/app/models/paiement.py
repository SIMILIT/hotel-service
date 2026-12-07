from sqlalchemy import Column, Integer, Numeric, DateTime, String, ForeignKey, text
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
    
    # 👇 String(50) pour accepter Carte, Espèces, PayPal
    methode = Column(String(50), nullable=True)
    
    date_paiement = Column(
        DateTime,
        server_default=text("CURRENT_TIMESTAMP")
    )
    
    # 👇 String(50) pour accepter Réussi, Échoué, En attente
    statut = Column(
        String(50),
        server_default=text("'En attente'")
    )