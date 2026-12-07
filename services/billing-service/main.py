from contextlib import asynccontextmanager
import asyncio

from fastapi import FastAPI
from sqlalchemy import text

from app.database import engine
from app.routes.factures import router as factures_router
from app.routes.paiements import router as paiements_router
from app.routes.rapport import router as rapport_router
from fastapi.middleware.cors import CORSMiddleware


from app.services.rabbitmq_service import (
    connect_rabbitmq,
    close_rabbitmq,
    consume_reservations
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_rabbitmq()
    print("Billing Service connecté à RabbitMQ")

    asyncio.create_task(consume_reservations())

    yield

    await close_rabbitmq()


app = FastAPI(
    title="Hotel Billing Service",
    description="Microservice de facturation et paiement",
    version="1.0.0",
    lifespan=lifespan
)

# 👇 AJOUTER CE BLOC DE CONFIGURATION CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[ "http://localhost:5173", 
        "http://127.0.0.1:5173",
        "http://localhost:5174", 
        "http://127.0.0.1:5174"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(factures_router)
app.include_router(paiements_router)
app.include_router(rapport_router)


@app.get("/")
def home():
    return {
        "message": "Billing Service is running!"
    }


@app.get("/health")
def health():
    return {
        "status": "OK"
    }


@app.get("/db-check")
def check_database():
    try:
        with engine.connect() as connection:
            result = connection.execute(text("SELECT DATABASE()"))
            database_name = result.scalar()

        return {
            "status": "Connected",
            "database": database_name
        }

    except Exception as e:
        return {
            "status": "Error",
            "message": str(e)
        }