from fastapi import FastAPI

app = FastAPI(title="Billing Service")

@app.get("/")
def read_root():
    return {"message": "Bienvenue sur le service de facturation", "status": "OK"}