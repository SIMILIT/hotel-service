from sqlalchemy import Column, Integer, String, Text
from app.database import Base


class Rapport(Base):
    __tablename__ = "rapport"

    idRapport = Column(Integer, primary_key=True, autoincrement=True)
    typeRapport = Column(String(50), nullable=False)
    contenu = Column(Text, nullable=True)
    idUtilisateur = Column(Integer, nullable=False)