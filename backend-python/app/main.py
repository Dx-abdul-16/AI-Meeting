from fastapi import FastAPI
from app.routers.ai_router import router as ai_router

app = FastAPI(title="AI Meeting Intelligence Service", version="1.0.0")

app.include_router(ai_router)


@app.get('/health')
def health():
    return {"status": "ok"}
