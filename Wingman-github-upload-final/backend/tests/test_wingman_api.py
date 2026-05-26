"""Backend regression tests for Wingman AI."""
import os
import uuid
import pytest
import requests

BASE_URL = os.environ.get("EXPO_PUBLIC_BACKEND_URL", "https://wingman-go-1.preview.emergentagent.com").rstrip("/")
USER_ID = f"TEST_{uuid.uuid4().hex[:8]}"
HEADERS = {"Content-Type": "application/json", "X-User-Id": USER_ID}

state = {}


def url(p): return f"{BASE_URL}/api{p}"


# Health
def test_root():
    r = requests.get(url("/"))
    assert r.status_code == 200
    assert r.json().get("status") == "ok"


# Destinations
def test_list_destinations():
    r = requests.get(url("/destinations"))
    assert r.status_code == 200
    data = r.json()
    assert len(data) >= 6
    ids = {d["id"] for d in data}
    assert {"goa", "manali", "jaipur", "tokyo", "paris", "bali"}.issubset(ids)


def test_destination_search():
    r = requests.get(url("/destinations"), params={"q": "goa"})
    assert r.status_code == 200
    assert any(d["id"] == "goa" for d in r.json())


def test_destination_suggestions():
    r = requests.get(url("/destinations/goa/suggestions"), params={"interests": "beach,food"})
    assert r.status_code == 200
    suggestions = r.json()
    assert 1 <= len(suggestions) <= 6


# Profile
def test_create_profile_and_get():
    body = {"name": "Riya", "age": 24, "travel_style": "explorer",
            "interests": ["beach", "food"], "travel_with": "Friends",
            "instagram_links": []}
    r = requests.post(url("/profile"), json=body, headers=HEADERS)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["user_id"] == USER_ID
    assert data["name"] == "Riya"

    r2 = requests.get(url("/profile"), headers=HEADERS)
    assert r2.status_code == 200
    assert r2.json()["name"] == "Riya"


def test_profile_missing_user_id():
    r = requests.get(url("/profile"))
    assert r.status_code == 401


# Trips
def test_create_trip():
    body = {"destination_id": "goa", "num_days": 3, "start_date": "2026-02-01",
            "travel_with": "Friends", "group_members": ["Riya", "Aman"]}
    r = requests.post(url("/trips"), json=body, headers=HEADERS)
    assert r.status_code == 200, r.text
    trip = r.json()
    assert trip["destination_id"] == "goa"
    assert trip["num_days"] == 3
    assert len(trip["days"]) == 3
    assert any(p for d in trip["days"] for p in d["places"])
    state["trip_id"] = trip["id"]
    state["day1_place_ids"] = [p["id"] for p in trip["days"][0]["places"]]


def test_list_trips():
    r = requests.get(url("/trips"), headers=HEADERS)
    assert r.status_code == 200
    trips = r.json()
    assert any(t["id"] == state["trip_id"] for t in trips)


def test_get_trip():
    r = requests.get(url(f"/trips/{state['trip_id']}"), headers=HEADERS)
    assert r.status_code == 200
    assert r.json()["id"] == state["trip_id"]


def test_add_place():
    place = {"id": "", "name": "TEST_Custom Cafe", "category": "food",
             "tags": ["food"], "popularity": 70, "time_spent_hr": 1.5,
             "best_time": "Evening", "cost_cab": 200, "cost_public": 50, "cost_walk": 0}
    body = {"day": 1, "place": place}
    r = requests.post(url(f"/trips/{state['trip_id']}/places/add"), json=body, headers=HEADERS)
    assert r.status_code == 200, r.text
    trip = r.json()
    day1 = next(d for d in trip["days"] if d["day"] == 1)
    custom = [p for p in day1["places"] if p["name"] == "TEST_Custom Cafe"]
    assert custom and custom[0]["id"].startswith("custom-")
    state["custom_pid"] = custom[0]["id"]


def test_reorder_places():
    r = requests.get(url(f"/trips/{state['trip_id']}"), headers=HEADERS)
    day1 = next(d for d in r.json()["days"] if d["day"] == 1)
    pids = [p["id"] for p in day1["places"]]
    reordered = list(reversed(pids))
    r2 = requests.post(url(f"/trips/{state['trip_id']}/places/reorder"),
                       json={"day": 1, "place_ids": reordered}, headers=HEADERS)
    assert r2.status_code == 200
    new_day1 = next(d for d in r2.json()["days"] if d["day"] == 1)
    assert [p["id"] for p in new_day1["places"]] == reordered


def test_remove_place():
    pid = state["custom_pid"]
    r = requests.post(url(f"/trips/{state['trip_id']}/places/remove"),
                      params={"day": 1, "place_id": pid}, headers=HEADERS)
    assert r.status_code == 200
    day1 = next(d for d in r.json()["days"] if d["day"] == 1)
    assert pid not in [p["id"] for p in day1["places"]]


def test_vote():
    pid = state["day1_place_ids"][0]
    r = requests.post(url(f"/trips/{state['trip_id']}/vote"),
                      json={"place_id": pid, "direction": "up"}, headers=HEADERS)
    assert r.status_code == 200
    assert r.json()["votes"][pid]["up"] >= 1
    r2 = requests.post(url(f"/trips/{state['trip_id']}/vote"),
                       json={"place_id": pid, "direction": "down"}, headers=HEADERS)
    assert r2.json()["votes"][pid]["down"] >= 1


def test_start_stop_in_trip():
    r = requests.post(url(f"/trips/{state['trip_id']}/start"), headers=HEADERS)
    assert r.status_code == 200 and r.json()["in_trip_mode"] is True
    g = requests.get(url(f"/trips/{state['trip_id']}"), headers=HEADERS).json()
    assert g["in_trip_mode"] is True
    r2 = requests.post(url(f"/trips/{state['trip_id']}/stop"), headers=HEADERS)
    assert r2.json()["in_trip_mode"] is False


def test_emergency():
    r = requests.get(url("/emergency"))
    assert r.status_code == 200
    data = r.json()
    assert data["police"] == "112"
    assert data["ambulance"] == "108"


def test_chat_llm():
    session = f"TEST_sess_{uuid.uuid4().hex[:6]}"
    body = {"session_id": session, "message": "Suggest one must-try food in Goa in <=20 words.",
            "trip_id": state["trip_id"]}
    r = requests.post(url("/chat"), json=body, headers=HEADERS, timeout=60)
    assert r.status_code == 200, r.text
    reply = r.json().get("reply")
    assert reply and len(reply) > 5
    state["session"] = session


def test_chat_history():
    r = requests.get(url("/chat/history"), params={"session_id": state["session"]}, headers=HEADERS)
    assert r.status_code == 200
    assert len(r.json()) >= 1


def test_delete_trip_cleanup():
    r = requests.delete(url(f"/trips/{state['trip_id']}"), headers=HEADERS)
    assert r.status_code == 200
    r2 = requests.get(url(f"/trips/{state['trip_id']}"), headers=HEADERS)
    assert r2.status_code == 404
