from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from service import DreamGraphService


app = FastAPI(title="SOMNIA Dream Cartographer API", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)
service = DreamGraphService()


class DreamInput(BaseModel):
    text: str


@app.get("/api/graph")
def get_graph():
    return service.graph()


@app.get("/api/dreams/{dream_id}")
def get_dream(dream_id: str):
    dream = service.dream_detail(dream_id)
    if not dream:
        raise HTTPException(status_code=404, detail="Dream not found")
    return dream


@app.post("/api/dreams")
def create_dream(payload: DreamInput):
    if not payload.text.strip():
        raise HTTPException(status_code=400, detail="Dream text cannot be empty")
    return service.add_demo_dream(payload.text.strip())


@app.get("/api/demo-scenario")
def get_demo_scenario():
    return service.scenario
