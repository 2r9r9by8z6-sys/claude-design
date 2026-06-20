"""Mission Control AI Factory - Backend API.

Provides:
- Factory metadata + AI-generated pixel art images (Gemini Nano Banana)
- Real-time simulation of KPIs and logs (Démarrer / Pause / Reprendre / Stop)
- Persistent storage via MongoDB
"""
from __future__ import annotations

import asyncio
import base64
import logging
import os
import random
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, List, Optional

from dotenv import load_dotenv
from fastapi import APIRouter, FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, ConfigDict, Field
from starlette.middleware.cors import CORSMiddleware

from factories_data import FACTORIES, FACTORY_INDEX
from image_generator import generate_factory_image

# ---------------------------------------------------------------------------
# Setup
# ---------------------------------------------------------------------------
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

STATIC_DIR = ROOT_DIR / "static"
IMAGES_DIR = STATIC_DIR / "images"
IMAGES_DIR.mkdir(parents=True, exist_ok=True)

mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

app = FastAPI(title="Mission Control AI Factory")
api_router = APIRouter(prefix="/api")

logger = logging.getLogger("mission_control")
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)


# ---------------------------------------------------------------------------
# In-memory simulation state
# ---------------------------------------------------------------------------
class SimulationState:
    def __init__(self) -> None:
        self.running: bool = True
        self.mode: str = "active"  # active | paused | stopped
        self.started_at: datetime = datetime.now(timezone.utc)
        self.agents_actifs: int = 9
        self.agents_total: int = 12
        self.prospects_traites: int = 871
        self.prospects_today: int = 117
        self.emails_a_valider: int = 5
        self.score_moyen: int = 83
        self.score_delta: int = 7
        self.cpu: int = 42
        self.memoire: int = 62
        self.disque: int = 27
        self.reseau: int = 53
        self.system_health: int = 100
        self.business_level: int = 2
        self.business_progress: float = 186.0
        self.business_target: float = 300.0
        self.xp_current: int = 2500
        self.xp_next: int = 4000
        self.tick: int = 0
        self.factory_status: dict[str, dict[str, Any]] = {
            f["id"]: {
                "status": f.get("default_status", "online"),
                "module": f["module"],
                "charge": random.randint(40, 80),
                "success_rate": round(random.uniform(94.0, 99.5), 1),
                "last_run_sec": random.randint(30, 300),
            }
            for f in FACTORIES
        }
        self.logs: list[dict[str, Any]] = []
        self.activity: list[dict[str, Any]] = []
        self.objectives: list[dict[str, Any]] = [
            {"id": "prospects", "label": "Traiter 1000 prospects", "current": 871, "target": 1000, "color": "green"},
            {"id": "score", "label": "Atteindre un score moyen de 80", "current": 83, "target": 80, "color": "green"},
            {"id": "emails", "label": "Valider 10 emails", "current": 5, "target": 10, "color": "yellow"},
            {"id": "followups", "label": "Générer 50 follow-ups", "current": 17, "target": 50, "color": "orange"},
        ]
        self._seed_logs()
        self._seed_activity()

    def _seed_logs(self) -> None:
        seeds = [
            ("prospection", "Scan terminé - 128 nouveaux prospects"),
            ("analyse", "Source LinkedIn analysée"),
            ("prospection", "Scan domaine - Campagne A"),
            ("scoring", "Filtres industriels mis à jour"),
            ("hq", "Connexion API OK"),
        ]
        now = datetime.now(timezone.utc)
        for i, (src, msg) in enumerate(seeds):
            self.logs.append(
                {
                    "id": str(uuid.uuid4()),
                    "ts": now.replace(microsecond=0).isoformat(),
                    "source": src,
                    "message": msg,
                    "level": "info",
                }
            )

    def _seed_activity(self) -> None:
        seeds = [
            ("prospection", "PROSPECTION", "128 prospects trouvés"),
            ("analyse", "ANALYSE SITE", "24 sites analysés"),
            ("scoring", "SCORING", "Score moyen: 83/100"),
            ("mail", "EMAILS", "5 emails en attente de validation"),
            ("followup", "FOLLOW-UP", "17 réponses reçues"),
        ]
        now = datetime.now(timezone.utc)
        for src, label, msg in seeds:
            self.activity.append(
                {
                    "id": str(uuid.uuid4()),
                    "ts": now.replace(microsecond=0).isoformat(),
                    "source": src,
                    "label": label,
                    "message": msg,
                }
            )

    def add_log(self, source: str, message: str, level: str = "info") -> None:
        self.logs.insert(
            0,
            {
                "id": str(uuid.uuid4()),
                "ts": datetime.now(timezone.utc).replace(microsecond=0).isoformat(),
                "source": source,
                "message": message,
                "level": level,
            },
        )
        self.logs = self.logs[:50]

    def add_activity(self, source: str, label: str, message: str) -> None:
        self.activity.insert(
            0,
            {
                "id": str(uuid.uuid4()),
                "ts": datetime.now(timezone.utc).replace(microsecond=0).isoformat(),
                "source": source,
                "label": label,
                "message": message,
            },
        )
        self.activity = self.activity[:20]

    def _tick_kpis(self) -> None:
        if random.random() < 0.7:
            inc = random.randint(1, 5)
            self.prospects_traites += inc
            self.prospects_today += inc
            self.objectives[0]["current"] = min(self.prospects_traites, 1500)
        if random.random() < 0.25:
            self.emails_a_valider = max(0, self.emails_a_valider + random.choice([-1, 1, 1]))
            self.objectives[2]["current"] = min(self.emails_a_valider, 10)
        self.score_moyen = max(60, min(99, self.score_moyen + random.choice([-1, 0, 0, 1])))
        self.objectives[1]["current"] = self.score_moyen
        if random.random() < 0.15:
            self.agents_actifs = max(1, min(self.agents_total, self.agents_actifs + random.choice([-1, 1])))

    def _tick_system(self) -> None:
        self.cpu = max(5, min(95, self.cpu + random.randint(-5, 5)))
        self.memoire = max(10, min(95, self.memoire + random.randint(-3, 3)))
        self.disque = max(5, min(95, self.disque + random.randint(-2, 2)))
        self.reseau = max(5, min(95, self.reseau + random.randint(-4, 4)))

    def _tick_business(self) -> None:
        if random.random() < 0.3:
            self.business_progress = min(
                self.business_target,
                self.business_progress + round(random.uniform(0.5, 4.0), 1),
            )
        if random.random() < 0.4:
            self.xp_current = min(self.xp_next, self.xp_current + random.randint(5, 25))

    def _tick_factories(self) -> None:
        for fs in self.factory_status.values():
            fs["charge"] = max(10, min(99, fs["charge"] + random.randint(-4, 4)))
            fs["last_run_sec"] = max(1, fs["last_run_sec"] + random.choice([-30, -10, 10, 30, 60]))
            if random.random() < 0.05:
                fs["success_rate"] = round(
                    max(85.0, min(99.9, fs["success_rate"] + random.uniform(-0.3, 0.3))),
                    1,
                )
        # Occasionally trigger Debug bug
        if random.random() < 0.06:
            self.factory_status["debug"]["status"] = "error"
        elif random.random() < 0.4:
            self.factory_status["debug"]["status"] = "online"

    def _tick_logs(self) -> None:
        if random.random() >= 0.55:
            return
        choices = [
            ("prospection", "Nouveau prospect identifié"),
            ("analyse", "Site web analysé - score calculé"),
            ("scoring", "Pondération recalibrée"),
            ("mail", "Email généré - en attente validation"),
            ("validation", "Email validé par humain"),
            ("followup", "Réponse détectée - thread mis à jour"),
            ("code", "Module code-gen exécuté avec succès"),
            ("debug", "Erreur intermittente détectée"),
            ("memoire", "Nœud mémoire indexé"),
            ("hq", "Heartbeat système OK"),
        ]
        src, msg = random.choice(choices)
        level = "error" if src == "debug" and random.random() < 0.3 else "info"
        self.add_log(src, msg, level)

    def _tick_activity(self) -> None:
        if random.random() >= 0.25:
            return
        choices = [
            ("prospection", "PROSPECTION", f"{random.randint(5, 50)} prospects trouvés"),
            ("analyse", "ANALYSE SITE", f"{random.randint(2, 12)} sites analysés"),
            ("scoring", "SCORING", f"Score moyen: {self.score_moyen}/100"),
            ("mail", "EMAILS", f"{self.emails_a_valider} emails en attente"),
            ("followup", "FOLLOW-UP", f"{random.randint(1, 8)} réponses reçues"),
        ]
        self.add_activity(*random.choice(choices))

    def step(self) -> None:
        """Advance the simulation by one tick."""
        if self.mode != "active":
            return
        self.tick += 1
        self._tick_kpis()
        self._tick_system()
        self._tick_business()
        self._tick_factories()
        self._tick_logs()
        self._tick_activity()


STATE = SimulationState()


async def simulation_loop() -> None:
    while True:
        try:
            STATE.step()
        except Exception:  # noqa: BLE001
            logger.exception("simulation step failed")
        await asyncio.sleep(2.5)


# ---------------------------------------------------------------------------
# Pydantic Models
# ---------------------------------------------------------------------------
class FactoryOut(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    subtitle: str
    color: str
    icon: str
    module: str
    description: str
    long_description: str
    default_status: str
    grid: dict


class FactoryStatusOut(BaseModel):
    id: str
    status: str
    module: str
    charge: int
    success_rate: float
    last_run_sec: int


class StateOut(BaseModel):
    mode: str
    running: bool
    started_at: str
    tick: int
    kpis: dict
    system: dict
    business: dict
    user: dict
    factory_status: dict[str, FactoryStatusOut]


class LogOut(BaseModel):
    id: str
    ts: str
    source: str
    message: str
    level: str


class ActivityOut(BaseModel):
    id: str
    ts: str
    source: str
    label: str
    message: str


class ObjectiveOut(BaseModel):
    id: str
    label: str
    current: int
    target: int
    color: str


class SimulationAction(BaseModel):
    action: str  # start | pause | resume | stop | memory | export


class ImageStatusOut(BaseModel):
    id: str
    available: bool
    url: Optional[str] = None


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def _factory_to_out(f: dict) -> FactoryOut:
    return FactoryOut(**f)


def _state_payload() -> StateOut:
    return StateOut(
        mode=STATE.mode,
        running=STATE.running,
        started_at=STATE.started_at.isoformat(),
        tick=STATE.tick,
        kpis={
            "agents_actifs": STATE.agents_actifs,
            "agents_total": STATE.agents_total,
            "prospects_traites": STATE.prospects_traites,
            "prospects_today": STATE.prospects_today,
            "emails_a_valider": STATE.emails_a_valider,
            "score_moyen": STATE.score_moyen,
            "score_delta": STATE.score_delta,
        },
        system={
            "cpu": STATE.cpu,
            "memoire": STATE.memoire,
            "disque": STATE.disque,
            "reseau": STATE.reseau,
            "health": STATE.system_health,
        },
        business={
            "level": STATE.business_level,
            "progress": STATE.business_progress,
            "target": STATE.business_target,
            "tiers": [
                {"level": "Niv. 1 → 2", "amount": 100, "status": "atteint"},
                {"level": "Niv. 2 → 3", "amount": 300, "status": "en cours"},
                {"level": "Niv. 3 → 4", "amount": 750, "status": "à venir"},
            ],
        },
        user={
            "name": "Tom Kim",
            "level": 12,
            "xp_current": STATE.xp_current,
            "xp_next": STATE.xp_next,
        },
        factory_status={
            fid: FactoryStatusOut(id=fid, **fs)
            for fid, fs in STATE.factory_status.items()
        },
    )


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------
@api_router.get("/")
async def root() -> dict:
    return {"service": "Mission Control AI Factory", "status": "online"}


@api_router.get("/factories", response_model=List[FactoryOut])
async def list_factories() -> list[FactoryOut]:
    return [_factory_to_out(f) for f in FACTORIES]


@api_router.get("/factories/{factory_id}", response_model=FactoryOut)
async def get_factory(factory_id: str) -> FactoryOut:
    if factory_id not in FACTORY_INDEX:
        raise HTTPException(status_code=404, detail="Factory not found")
    return _factory_to_out(FACTORY_INDEX[factory_id])


@api_router.get("/state", response_model=StateOut)
async def get_state() -> StateOut:
    return _state_payload()


@api_router.get("/logs", response_model=List[LogOut])
async def get_logs(limit: int = 20) -> list[LogOut]:
    return [LogOut(**lg) for lg in STATE.logs[:limit]]


@api_router.get("/activity", response_model=List[ActivityOut])
async def get_activity(limit: int = 10) -> list[ActivityOut]:
    return [ActivityOut(**a) for a in STATE.activity[:limit]]


@api_router.get("/objectives", response_model=List[ObjectiveOut])
async def get_objectives() -> list[ObjectiveOut]:
    return [ObjectiveOut(**o) for o in STATE.objectives]


@api_router.post("/simulation/action")
async def simulation_action(payload: SimulationAction) -> dict:
    action = payload.action.lower()
    if action == "start":
        STATE.mode = "active"
        STATE.running = True
        STATE.started_at = datetime.now(timezone.utc)
        STATE.add_log("hq", "Campagne démarrée - tous les agents en ligne", "info")
    elif action == "pause":
        STATE.mode = "paused"
        STATE.add_log("hq", "Simulation mise en pause", "warning")
    elif action == "resume":
        STATE.mode = "active"
        STATE.running = True
        STATE.add_log("hq", "Simulation reprise", "info")
    elif action == "stop":
        STATE.mode = "stopped"
        STATE.running = False
        STATE.add_log("hq", "Campagne arrêtée par l'opérateur", "error")
    elif action == "memory":
        STATE.add_log("memoire", "Synchronisation mémoire vectorielle effectuée", "info")
    elif action == "export":
        STATE.add_log("hq", "Logs exportés vers /var/log/mc.log", "info")
    else:
        raise HTTPException(status_code=400, detail=f"Unknown action: {action}")

    # persist last action to mongo (non-blocking)
    try:
        await db.actions.insert_one(
            {
                "id": str(uuid.uuid4()),
                "action": action,
                "ts": datetime.now(timezone.utc).isoformat(),
            }
        )
    except Exception:  # noqa: BLE001
        logger.exception("failed to persist action")

    return {"ok": True, "mode": STATE.mode, "action": action}


@api_router.get("/factories/{factory_id}/image-status", response_model=ImageStatusOut)
async def image_status(factory_id: str) -> ImageStatusOut:
    if factory_id not in FACTORY_INDEX:
        raise HTTPException(status_code=404, detail="Factory not found")
    path = IMAGES_DIR / f"{factory_id}.png"
    if path.exists():
        return ImageStatusOut(id=factory_id, available=True, url=f"/api/factories/{factory_id}/image")
    return ImageStatusOut(id=factory_id, available=False)


@api_router.post("/factories/{factory_id}/generate-image", response_model=ImageStatusOut)
async def generate_image_endpoint(factory_id: str) -> ImageStatusOut:
    if factory_id not in FACTORY_INDEX:
        raise HTTPException(status_code=404, detail="Factory not found")
    path = IMAGES_DIR / f"{factory_id}.png"
    if path.exists():
        return ImageStatusOut(id=factory_id, available=True, url=f"/api/factories/{factory_id}/image")

    factory = FACTORY_INDEX[factory_id]
    try:
        b64 = await generate_factory_image(factory)
        path.write_bytes(base64.b64decode(b64))
        STATE.add_log("hq", f"Pixel art généré pour {factory['name']}", "info")
        return ImageStatusOut(id=factory_id, available=True, url=f"/api/factories/{factory_id}/image")
    except Exception as exc:  # noqa: BLE001
        logger.exception("image generation failed for %s", factory_id)
        raise HTTPException(status_code=500, detail=f"Generation failed: {exc}")


@api_router.get("/factories/{factory_id}/image")
async def get_factory_image(factory_id: str):
    from fastapi.responses import FileResponse
    if factory_id not in FACTORY_INDEX:
        raise HTTPException(status_code=404, detail="Factory not found")
    path = IMAGES_DIR / f"{factory_id}.png"
    if not path.exists():
        raise HTTPException(status_code=404, detail="Image not generated yet")
    # Detect actual format from magic bytes (Gemini may return JPEG bytes)
    with path.open("rb") as fh:
        head = fh.read(4)
    media = "image/jpeg" if head[:3] == b"\xff\xd8\xff" else "image/png"
    return FileResponse(path, media_type=media)


# ---------------------------------------------------------------------------
# Wire up
# ---------------------------------------------------------------------------
app.include_router(api_router)
app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def _on_startup() -> None:
    asyncio.create_task(simulation_loop())
    logger.info("Mission Control simulation loop started")


@app.on_event("shutdown")
async def shutdown_db_client() -> None:
    client.close()
