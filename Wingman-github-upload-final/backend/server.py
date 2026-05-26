"""Wingman AI - FastAPI backend.

Single-device users (no auth). `user_id` is generated client-side and sent in
the X-User-Id header. All data is keyed by it.
"""
from fastapi import FastAPI, APIRouter, Header, HTTPException
from dotenv import load_dotenv
from fastapi.responses import FileResponse
from starlette.middleware.cors import CORSMiddleware
from starlette.staticfiles import StaticFiles
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import json
import re
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
from copy import deepcopy

try:
    from emergentintegrations.llm.chat import LlmChat, UserMessage
except ImportError:
    LlmChat = None
    UserMessage = None
from data import DESTINATIONS, PLACES, EMERGENCY_INFO

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

class _DeleteResult:
    def __init__(self, deleted_count: int):
        self.deleted_count = deleted_count


class _MemoryCursor:
    def __init__(self, docs: List[dict]):
        self.docs = docs

    def sort(self, key: str, direction: int):
        self.docs.sort(key=lambda doc: doc.get(key, ""), reverse=direction < 0)
        return self

    def __aiter__(self):
        self._idx = 0
        return self

    async def __anext__(self):
        if self._idx >= len(self.docs):
            raise StopAsyncIteration
        doc = deepcopy(self.docs[self._idx])
        self._idx += 1
        return doc


class _MemoryCollection:
    def __init__(self):
        self.docs: List[dict] = []

    def _matches(self, doc: dict, query: dict) -> bool:
        return all(doc.get(k) == v for k, v in query.items())

    async def find_one(self, query: dict, projection: Optional[dict] = None):
        for doc in self.docs:
            if self._matches(doc, query):
                return deepcopy(doc)
        return None

    def find(self, query: dict, projection: Optional[dict] = None):
        return _MemoryCursor([deepcopy(doc) for doc in self.docs if self._matches(doc, query)])

    async def insert_one(self, doc: dict):
        self.docs.append(deepcopy(doc))

    async def update_one(self, query: dict, update: dict, upsert: bool = False):
        for doc in self.docs:
            if self._matches(doc, query):
                doc.update(deepcopy(update.get("$set", {})))
                return
        if upsert:
            new_doc = deepcopy(query)
            new_doc.update(deepcopy(update.get("$set", {})))
            self.docs.append(new_doc)

    async def delete_one(self, query: dict):
        for idx, doc in enumerate(self.docs):
            if self._matches(doc, query):
                del self.docs[idx]
                return _DeleteResult(1)
        return _DeleteResult(0)


class _MemoryDB:
    def __init__(self):
        self.profiles = _MemoryCollection()
        self.trips = _MemoryCollection()
        self.chats = _MemoryCollection()


class _NoopClient:
    def close(self):
        pass


mongo_url = os.environ.get("MONGO_URL", "")
if mongo_url:
    client = AsyncIOMotorClient(mongo_url)
    db = client[os.environ.get("DB_NAME", "wingman")]
else:
    logging.warning("MONGO_URL not set; using in-memory local data store.")
    client = _NoopClient()
    db = _MemoryDB()

EMERGENT_LLM_KEY = os.environ.get("EMERGENT_LLM_KEY", "")

app = FastAPI(title="Wingman AI")
api = APIRouter(prefix="/api")

# ---------- Models ----------
class Profile(BaseModel):
    user_id: str
    name: str
    age: int
    travel_style: str  # budget | luxury | explorer | chill
    interests: List[str] = []
    travel_with: str = "Solo"  # Solo | Friends | Family
    narration_style: str = "casual"  # soulful | funfacts | academic | casual
    instagram_links: List[str] = []
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class ProfileIn(BaseModel):
    name: str
    age: int
    travel_style: str
    interests: List[str] = []
    travel_with: str = "Solo"
    narration_style: str = "casual"
    instagram_links: List[str] = []


class Expense(BaseModel):
    id: str = Field(default_factory=lambda: f"e_{uuid.uuid4().hex[:8]}")
    description: str
    amount: float
    paid_by: str
    participants: List[str] = []  # names; equal split among these
    note: str = ""
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class ExpenseIn(BaseModel):
    description: str
    amount: float
    paid_by: str
    participants: List[str] = []
    note: str = ""


class Place(BaseModel):
    id: str
    name: str
    category: str = ""
    tags: List[str] = []
    popularity: int = 70
    time_spent_hr: float = 2
    best_time: str = "Morning"
    real_pop: bool = False
    cost_cab: int = 200
    cost_public: int = 50
    cost_walk: int = 0
    description: str = ""
    travel_minutes_from_prev: int = 30


class Day(BaseModel):
    day: int
    title: str = ""
    places: List[Place] = []


class Trip(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    destination_id: str
    destination_name: str
    destination_image: str = ""
    num_days: int
    start_date: str = ""
    days: List[Day] = []
    group_members: List[str] = []
    votes: Dict[str, Dict[str, int]] = {}  # {place_id: {"up": n, "down": n}}
    expenses: List[Expense] = []
    in_trip_mode: bool = False
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class TripCreate(BaseModel):
    destination_id: str
    num_days: int
    start_date: str = ""
    travel_with: str = "Solo"
    group_members: List[str] = []


class ChatRequest(BaseModel):
    session_id: str
    message: str
    trip_id: Optional[str] = None


class VoteRequest(BaseModel):
    place_id: str
    direction: str  # "up" | "down"
    voter: str = "You"


class AddPlaceRequest(BaseModel):
    day: int
    place: Place


class ReorderRequest(BaseModel):
    day: int
    place_ids: List[str]


# ---------- Helpers ----------
def _clean(doc: dict) -> dict:
    if not doc:
        return doc
    doc.pop("_id", None)
    return doc


def _require_user(x_user_id: Optional[str]) -> str:
    if not x_user_id:
        raise HTTPException(401, "Missing X-User-Id header")
    return x_user_id


def _build_auto_itinerary(destination_id: str, num_days: int, interests: List[str]) -> List[Day]:
    pool = list(PLACES.get(destination_id, []))
    if not pool:
        return [Day(day=i + 1, title=f"Day {i + 1}", places=[]) for i in range(num_days)]
    # Rank: matches interests > popularity
    def score(p):
        match = sum(1 for t in p.get("tags", []) if t in interests)
        return (match, p.get("popularity", 0))
    pool.sort(key=score, reverse=True)
    per_day = max(2, min(4, len(pool) // max(1, num_days) + 1))
    days = []
    idx = 0
    for d in range(num_days):
        picks = []
        for i in range(per_day):
            if idx < len(pool):
                p = dict(pool[idx])
                p["travel_minutes_from_prev"] = 0 if i == 0 else 25
                picks.append(Place(**p))
                idx += 1
        days.append(Day(day=d + 1, title=f"Day {d + 1}", places=picks))
    return days


async def _ai_refine_itinerary(trip: Trip, profile: Optional[dict]) -> Optional[str]:
    """Return a short personalised note for the trip header (best-effort)."""
    if not EMERGENT_LLM_KEY:
        return None
    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"trip-note-{trip.id}",
            system_message="You are Wingman, a witty travel buddy. Reply in <=40 words, no markdown.",
        ).with_model("anthropic", "claude-sonnet-4-5-20250929")
        prof_bits = ""
        if profile:
            prof_bits = f" Traveller is {profile.get('name')}, {profile.get('age')}, style: {profile.get('travel_style')}, interests: {', '.join(profile.get('interests', []))}, going with: {profile.get('travel_with')}."
        msg = UserMessage(
            text=f"Write a quick hype intro for a {trip.num_days}-day trip to {trip.destination_name}.{prof_bits}"
        )
        return await chat.send_message(msg)
    except Exception as e:
        logging.warning(f"AI note failed: {e}")
        return None


# ---------- Routes ----------
@api.get("/")
async def root():
    return {"app": "Wingman AI", "status": "ok"}


@api.get("/destinations")
async def list_destinations(q: str = ""):
    items = DESTINATIONS
    if q:
        ql = q.lower()
        items = [d for d in items if ql in d["name"].lower() or ql in d["country"].lower() or any(ql in t for t in d["tags"])]
    return items


@api.get("/destinations/{dest_id}")
async def get_destination(dest_id: str):
    d = next((x for x in DESTINATIONS if x["id"] == dest_id), None)
    if not d:
        raise HTTPException(404, "Destination not found")
    return {**d, "places": PLACES.get(dest_id, []), "emergency": EMERGENCY_INFO.get("in")}


@api.get("/destinations/{dest_id}/suggestions")
async def get_suggestions(dest_id: str, interests: str = ""):
    pool = list(PLACES.get(dest_id, []))
    if interests:
        wants = [i.strip() for i in interests.split(",") if i.strip()]
        pool.sort(key=lambda p: sum(1 for t in p.get("tags", []) if t in wants), reverse=True)
    return pool[:6]


# Profile
@api.post("/profile", response_model=Profile)
async def upsert_profile(body: ProfileIn, x_user_id: Optional[str] = Header(None)):
    uid = _require_user(x_user_id)
    profile = Profile(user_id=uid, **body.model_dump())
    await db.profiles.update_one({"user_id": uid}, {"$set": profile.model_dump()}, upsert=True)
    return profile


@api.get("/profile", response_model=Optional[Profile])
async def get_profile(x_user_id: Optional[str] = Header(None)):
    uid = _require_user(x_user_id)
    doc = await db.profiles.find_one({"user_id": uid}, {"_id": 0})
    return doc


# Trips
@api.post("/trips", response_model=Trip)
async def create_trip(body: TripCreate, x_user_id: Optional[str] = Header(None)):
    uid = _require_user(x_user_id)
    dest = next((x for x in DESTINATIONS if x["id"] == body.destination_id), None)
    if not dest:
        raise HTTPException(404, "Destination not found")
    profile = await db.profiles.find_one({"user_id": uid}, {"_id": 0})
    interests = (profile or {}).get("interests", [])
    days = _build_auto_itinerary(body.destination_id, body.num_days, interests)
    trip = Trip(
        user_id=uid,
        destination_id=dest["id"],
        destination_name=dest["name"],
        destination_image=dest["image"],
        num_days=body.num_days,
        start_date=body.start_date,
        days=days,
        group_members=body.group_members,
    )
    await db.trips.insert_one(trip.model_dump())
    return trip


@api.get("/trips", response_model=List[Trip])
async def list_trips(x_user_id: Optional[str] = Header(None)):
    uid = _require_user(x_user_id)
    cursor = db.trips.find({"user_id": uid}, {"_id": 0}).sort("created_at", -1)
    return [Trip(**doc) async for doc in cursor]


@api.get("/trips/{trip_id}", response_model=Trip)
async def get_trip(trip_id: str, x_user_id: Optional[str] = Header(None)):
    uid = _require_user(x_user_id)
    doc = await db.trips.find_one({"id": trip_id, "user_id": uid}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Trip not found")
    return Trip(**doc)


@api.delete("/trips/{trip_id}")
async def delete_trip(trip_id: str, x_user_id: Optional[str] = Header(None)):
    uid = _require_user(x_user_id)
    res = await db.trips.delete_one({"id": trip_id, "user_id": uid})
    return {"deleted": res.deleted_count}


@api.post("/trips/{trip_id}/places/add")
async def add_place(trip_id: str, body: AddPlaceRequest, x_user_id: Optional[str] = Header(None)):
    uid = _require_user(x_user_id)
    doc = await db.trips.find_one({"id": trip_id, "user_id": uid}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Trip not found")
    trip = Trip(**doc)
    for d in trip.days:
        if d.day == body.day:
            p = body.place
            if not p.id:
                p.id = f"custom-{uuid.uuid4().hex[:6]}"
            d.places.append(p)
            break
    await db.trips.update_one({"id": trip_id}, {"$set": {"days": [d.model_dump() for d in trip.days]}})
    return trip


@api.post("/trips/{trip_id}/places/remove")
async def remove_place(trip_id: str, day: int, place_id: str, x_user_id: Optional[str] = Header(None)):
    uid = _require_user(x_user_id)
    doc = await db.trips.find_one({"id": trip_id, "user_id": uid}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Trip not found")
    trip = Trip(**doc)
    for d in trip.days:
        if d.day == day:
            d.places = [p for p in d.places if p.id != place_id]
    await db.trips.update_one({"id": trip_id}, {"$set": {"days": [d.model_dump() for d in trip.days]}})
    return trip


@api.post("/trips/{trip_id}/places/reorder")
async def reorder_places(trip_id: str, body: ReorderRequest, x_user_id: Optional[str] = Header(None)):
    uid = _require_user(x_user_id)
    doc = await db.trips.find_one({"id": trip_id, "user_id": uid}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Trip not found")
    trip = Trip(**doc)
    for d in trip.days:
        if d.day == body.day:
            lookup = {p.id: p for p in d.places}
            d.places = [lookup[pid] for pid in body.place_ids if pid in lookup]
    await db.trips.update_one({"id": trip_id}, {"$set": {"days": [d.model_dump() for d in trip.days]}})
    return trip


@api.post("/trips/{trip_id}/vote")
async def vote(trip_id: str, body: VoteRequest, x_user_id: Optional[str] = Header(None)):
    uid = _require_user(x_user_id)
    doc = await db.trips.find_one({"id": trip_id, "user_id": uid}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Trip not found")
    votes = doc.get("votes", {}) or {}
    cur = votes.get(body.place_id, {"up": 0, "down": 0})
    if body.direction == "up":
        cur["up"] = cur.get("up", 0) + 1
    else:
        cur["down"] = cur.get("down", 0) + 1
    votes[body.place_id] = cur
    await db.trips.update_one({"id": trip_id}, {"$set": {"votes": votes}})
    return {"votes": votes}


@api.post("/trips/{trip_id}/start")
async def start_in_trip(trip_id: str, x_user_id: Optional[str] = Header(None)):
    uid = _require_user(x_user_id)
    await db.trips.update_one({"id": trip_id, "user_id": uid}, {"$set": {"in_trip_mode": True}})
    return {"in_trip_mode": True}


@api.post("/trips/{trip_id}/stop")
async def stop_in_trip(trip_id: str, x_user_id: Optional[str] = Header(None)):
    uid = _require_user(x_user_id)
    await db.trips.update_one({"id": trip_id, "user_id": uid}, {"$set": {"in_trip_mode": False}})
    return {"in_trip_mode": False}


# Chat
@api.post("/chat")
async def chat_endpoint(body: ChatRequest, x_user_id: Optional[str] = Header(None)):
    uid = _require_user(x_user_id)
    if not EMERGENT_LLM_KEY:
        raise HTTPException(500, "LLM key missing")

    # Build context
    context = ""
    if body.trip_id:
        trip = await db.trips.find_one({"id": body.trip_id, "user_id": uid}, {"_id": 0})
        if trip:
            day_summaries = []
            for d in trip.get("days", []):
                names = ", ".join(p.get("name", "") for p in d.get("places", []))
                day_summaries.append(f"Day {d['day']}: {names}")
            context = f" Current trip to {trip.get('destination_name')} ({trip.get('num_days')} days). Plan: {' | '.join(day_summaries)}."
    profile = await db.profiles.find_one({"user_id": uid}, {"_id": 0})
    if profile:
        context += f" User: {profile.get('name')}, age {profile.get('age')}, style {profile.get('travel_style')}, interests {','.join(profile.get('interests', []))}, narration_style {profile.get('narration_style', 'casual')}."

    system = (
        "You are Wingman, a friendly Gen-Z travel assistant for young Indian travellers."
        " Keep replies concise (<=120 words), practical, and INR-priced where relevant."
        " Use short bullet points when listing places. Never ask follow-up questions unless required."
        + context
    )

    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=body.session_id,
            system_message=system,
        ).with_model("anthropic", "claude-sonnet-4-5-20250929")
        reply = await chat.send_message(UserMessage(text=body.message))
        # persist
        await db.chats.insert_one({
            "user_id": uid,
            "session_id": body.session_id,
            "trip_id": body.trip_id,
            "message": body.message,
            "reply": reply,
            "ts": datetime.now(timezone.utc).isoformat(),
        })
        return {"reply": reply}
    except Exception as e:
        logging.exception("chat failed")
        raise HTTPException(500, f"Chat error: {e}")


@api.get("/chat/history")
async def chat_history(session_id: str, x_user_id: Optional[str] = Header(None)):
    uid = _require_user(x_user_id)
    cur = db.chats.find({"user_id": uid, "session_id": session_id}, {"_id": 0}).sort("ts", 1)
    return [doc async for doc in cur]


# Emergency info
@api.get("/emergency")
async def emergency():
    return EMERGENCY_INFO["in"]


# ---------- Splitwise-like expenses ----------
@api.post("/trips/{trip_id}/expenses", response_model=Trip)
async def add_expense(trip_id: str, body: ExpenseIn, x_user_id: Optional[str] = Header(None)):
    uid = _require_user(x_user_id)
    doc = await db.trips.find_one({"id": trip_id, "user_id": uid}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Trip not found")
    trip = Trip(**doc)
    exp = Expense(**body.model_dump())
    if not exp.participants:
        exp.participants = trip.group_members or [exp.paid_by]
    trip.expenses.append(exp)
    await db.trips.update_one(
        {"id": trip_id},
        {"$set": {"expenses": [e.model_dump() for e in trip.expenses]}},
    )
    return trip


@api.delete("/trips/{trip_id}/expenses/{exp_id}", response_model=Trip)
async def delete_expense(trip_id: str, exp_id: str, x_user_id: Optional[str] = Header(None)):
    uid = _require_user(x_user_id)
    doc = await db.trips.find_one({"id": trip_id, "user_id": uid}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Trip not found")
    trip = Trip(**doc)
    trip.expenses = [e for e in trip.expenses if e.id != exp_id]
    await db.trips.update_one(
        {"id": trip_id},
        {"$set": {"expenses": [e.model_dump() for e in trip.expenses]}},
    )
    return trip


@api.get("/trips/{trip_id}/balances")
async def get_balances(trip_id: str, x_user_id: Optional[str] = Header(None)):
    """Compute per-person net balance and a simplified settlement plan."""
    uid = _require_user(x_user_id)
    doc = await db.trips.find_one({"id": trip_id, "user_id": uid}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Trip not found")
    expenses = doc.get("expenses", []) or []
    # Discover all people
    people: set = set()
    for e in expenses:
        people.add(e["paid_by"])
        for p in e.get("participants", []) or []:
            people.add(p)
    if not people:
        return {"total": 0, "balances": {}, "settlements": [], "expenses": []}

    net: Dict[str, float] = {p: 0.0 for p in people}
    total = 0.0
    for e in expenses:
        amt = float(e["amount"])
        total += amt
        parts = e.get("participants") or list(people)
        share = amt / max(1, len(parts))
        net[e["paid_by"]] += amt
        for p in parts:
            net[p] -= share

    # round
    net = {k: round(v, 2) for k, v in net.items()}

    # greedy debt simplification
    debtors = sorted([(p, v) for p, v in net.items() if v < -0.01], key=lambda x: x[1])
    creditors = sorted([(p, v) for p, v in net.items() if v > 0.01], key=lambda x: -x[1])
    settlements = []
    i = j = 0
    while i < len(debtors) and j < len(creditors):
        d_name, d_amt = debtors[i]
        c_name, c_amt = creditors[j]
        pay = min(-d_amt, c_amt)
        if pay > 0.01:
            settlements.append({"from": d_name, "to": c_name, "amount": round(pay, 2)})
        new_d = d_amt + pay
        new_c = c_amt - pay
        debtors[i] = (d_name, new_d)
        creditors[j] = (c_name, new_c)
        if abs(new_d) < 0.01:
            i += 1
        if new_c < 0.01:
            j += 1

    return {
        "total": round(total, 2),
        "balances": net,
        "settlements": settlements,
        "expenses": expenses,
    }


# ---------- Personalised narration (per place, in user's narration_style) ----------
NARRATION_PRESETS = {
    "soulful": "You are a soulful storyteller. Speak like a poet — lyrical, evocative, sensory. Paint pictures with words. Use slow rhythm. 80-110 words.",
    "funfacts": "You are a fun-facts machine. Punch out 3-4 short, surprising, well-known facts and a quirky local insider tip. Use short sentences. 60-90 words.",
    "academic": "You are an academic guide. Provide historical and cultural context with dates, dynasties, and architectural details. Authoritative but accessible. 90-120 words.",
    "casual": "You are a chill friend showing them around. Casual, warm, light slang OK, drop a tip you'd give a mate. 60-90 words.",
}


class NarrateRequest(BaseModel):
    place_name: str
    place_description: str = ""
    destination_name: str = ""


@api.post("/narrate")
async def narrate(body: NarrateRequest, x_user_id: Optional[str] = Header(None)):
    uid = _require_user(x_user_id)
    if not EMERGENT_LLM_KEY:
        raise HTTPException(500, "LLM key missing")
    prof = await db.profiles.find_one({"user_id": uid}, {"_id": 0}) or {}
    style_key = (prof.get("narration_style") or "casual").lower()
    style = NARRATION_PRESETS.get(style_key, NARRATION_PRESETS["casual"])
    interests = ", ".join(prof.get("interests", []) or [])
    sys = (
        f"{style}\n"
        "You are narrating for a walking tour — the user is at this exact place. "
        "Do NOT greet, do NOT use markdown, do NOT add headings. Speak directly about the place.\n"
        f"Lean into the user's interests: {interests or 'general travel'}."
    )
    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"narrate-{uid}-{body.place_name}",
            system_message=sys,
        ).with_model("anthropic", "claude-sonnet-4-5-20250929")
        prompt = f"Place: {body.place_name}. {('Context: ' + body.place_description) if body.place_description else ''} {('Destination: ' + body.destination_name) if body.destination_name else ''}"
        text = await chat.send_message(UserMessage(text=prompt.strip()))
        return {"text": text, "style": style_key}
    except Exception as e:
        logging.exception("narrate failed")
        raise HTTPException(500, f"Narration error: {e}")


app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

FRONTEND_DIST = ROOT_DIR.parent / "frontend" / "dist"
if FRONTEND_DIST.exists():
    app.mount("/_expo", StaticFiles(directory=FRONTEND_DIST / "_expo"), name="expo-assets")
    app.mount("/assets", StaticFiles(directory=FRONTEND_DIST / "assets"), name="assets")


    @app.get("/{full_path:path}")
    async def serve_frontend(full_path: str):
        target = FRONTEND_DIST / full_path
        if full_path and target.is_file():
            return FileResponse(target)

        html_target = FRONTEND_DIST / f"{full_path}.html"
        if full_path and html_target.is_file():
            return FileResponse(html_target)

        return FileResponse(FRONTEND_DIST / "index.html")

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")


@app.on_event("shutdown")
async def shutdown_db():
    client.close()
