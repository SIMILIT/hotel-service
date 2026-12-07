from sqlalchemy import Column, Integer, Numeric, DateTime, String, text
from app.database import Base

class Facture(Base):
    __tablename__ = "facture"

    id = Column(Integer, primary_key=True, autoincrement=True)
    idClient = Column(Integer, nullable=True)
    idReservation = Column(Integer, nullable=True)
    montant_total = Column(Numeric(10, 2), nullable=True)
    
    date_facture = Column(
        DateTime,
        server_default=text("CURRENT_TIMESTAMP")
    )
    
    # 👇 String(50) au lieu d'Enum pour éviter les bugs d'accents
    statut = Column(
        String(50),
        server_default=text("'En attente'")
    )