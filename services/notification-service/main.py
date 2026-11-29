from fastapi import FastAPI

app = FastAPI(title="Notification Service")

@app.get("/")
def read_root():
    return {"message": "Bienvenue sur le service de notification", "status": "OK"}