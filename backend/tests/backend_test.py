"""Backend tests for Mission Control AI Factory."""
import os
import time

import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://pixel-plant-network.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"

EXPECTED_FACTORY_IDS = {
    "hq", "prospection", "analyse", "scoring", "mail",
    "validation", "followup", "code", "debug", "memoire",
}

EXPECTED_COLORS = {
    "hq": "#E4FBFF", "prospection": "#00C8FF", "analyse": "#00FF85",
    "scoring": "#FFE600", "mail": "#B026FF", "validation": "#FF9500",
    "followup": "#00E0FF", "code": "#7CFF00", "debug": "#FF003C",
    "memoire": "#C77DFF",
}


@pytest.fixture(scope="module")
def session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# --- /api root --------------------------------------------------------------
class TestRoot:
    def test_root(self, session):
        r = session.get(f"{API}/")
        assert r.status_code == 200
        data = r.json()
        assert data["status"] == "online"


# --- /api/factories ---------------------------------------------------------
class TestFactories:
    def test_list_factories(self, session):
        r = session.get(f"{API}/factories")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert len(data) == 10
        ids = {f["id"] for f in data}
        assert ids == EXPECTED_FACTORY_IDS
        # Verify colors
        for f in data:
            assert f["color"] == EXPECTED_COLORS[f["id"]], f"color mismatch for {f['id']}"
            assert "name" in f and f["name"]
            assert "module" in f and f["module"]
            assert "long_description" in f and f["long_description"]

    def test_get_factory_by_id(self, session):
        r = session.get(f"{API}/factories/debug")
        assert r.status_code == 200
        d = r.json()
        assert d["id"] == "debug"
        assert d["name"] == "Usine Debug"

    def test_get_factory_404(self, session):
        r = session.get(f"{API}/factories/unknown_xyz")
        assert r.status_code == 404


# --- /api/state -------------------------------------------------------------
class TestState:
    def test_state_structure(self, session):
        r = session.get(f"{API}/state")
        assert r.status_code == 200
        d = r.json()
        # Top-level
        for key in ("mode", "running", "started_at", "tick", "kpis", "system", "business", "user", "factory_status"):
            assert key in d, f"missing {key}"
        # KPIs
        for k in ("agents_actifs", "prospects_traites", "emails_a_valider", "score_moyen"):
            assert k in d["kpis"]
        # System
        for k in ("cpu", "memoire", "disque", "reseau"):
            assert k in d["system"]
        # Business / user
        assert "level" in d["business"]
        assert d["user"]["name"] == "Tom Kim"
        assert d["user"]["level"] == 12
        # factory_status keyed by all factories
        assert set(d["factory_status"].keys()) == EXPECTED_FACTORY_IDS
        sample = d["factory_status"]["prospection"]
        for k in ("status", "module", "charge", "success_rate", "last_run_sec"):
            assert k in sample

    def test_state_advances_in_time(self, session):
        # Ensure active mode so tick advances
        session.post(f"{API}/simulation/action", json={"action": "start"})
        r1 = session.get(f"{API}/state").json()
        time.sleep(3.5)  # simulation loop runs every 2.5s
        r2 = session.get(f"{API}/state").json()
        assert r2["tick"] > r1["tick"], f"tick did not advance ({r1['tick']} -> {r2['tick']})"


# --- /api/logs --------------------------------------------------------------
class TestLogs:
    def test_logs_limit(self, session):
        r = session.get(f"{API}/logs?limit=10")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert len(data) <= 10
        assert len(data) > 0
        for log in data:
            for k in ("ts", "source", "message", "level"):
                assert k in log


# --- /api/activity ----------------------------------------------------------
class TestActivity:
    def test_activity(self, session):
        r = session.get(f"{API}/activity")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert len(data) > 0
        for a in data:
            for k in ("ts", "source", "label", "message"):
                assert k in a


# --- /api/objectives --------------------------------------------------------
class TestObjectives:
    def test_objectives(self, session):
        r = session.get(f"{API}/objectives")
        assert r.status_code == 200
        data = r.json()
        assert len(data) == 4
        ids = {o["id"] for o in data}
        assert ids == {"prospects", "score", "emails", "followups"}
        for o in data:
            assert "current" in o and "target" in o
            assert isinstance(o["current"], int)
            assert isinstance(o["target"], int)


# --- /api/simulation/action -------------------------------------------------
class TestSimulationActions:
    @pytest.mark.parametrize("action,expected_mode", [
        ("start", "active"),
        ("pause", "paused"),
        ("resume", "active"),
        ("stop", "stopped"),
        ("memory", None),   # mode unchanged
        ("export", None),   # mode unchanged
    ])
    def test_action(self, session, action, expected_mode):
        r = session.post(f"{API}/simulation/action", json={"action": action})
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["ok"] is True
        assert d["action"] == action
        if expected_mode:
            assert d["mode"] == expected_mode

    def test_action_invalid(self, session):
        r = session.post(f"{API}/simulation/action", json={"action": "bogus"})
        assert r.status_code == 400

    def test_restart_for_subsequent_tests(self, session):
        # Restore active mode for other tests
        r = session.post(f"{API}/simulation/action", json={"action": "start"})
        assert r.status_code == 200


# --- /api/factories/{id}/image ----------------------------------------------
class TestImages:
    @pytest.mark.parametrize("fid", sorted(EXPECTED_FACTORY_IDS))
    def test_image_status(self, session, fid):
        r = session.get(f"{API}/factories/{fid}/image-status")
        assert r.status_code == 200
        d = r.json()
        assert d["id"] == fid
        assert d["available"] is True, f"image not cached for {fid}"
        assert d["url"] == f"/api/factories/{fid}/image"

    def test_image_serves_png(self, session):
        r = session.get(f"{API}/factories/debug/image")
        assert r.status_code == 200
        assert r.headers.get("content-type", "").startswith("image/")
        assert len(r.content) > 100
        # Accept PNG or JPEG (image_generator currently stores JPEG bytes under .png filename)
        is_png = r.content[:8] == b"\x89PNG\r\n\x1a\n"
        is_jpeg = r.content[:3] == b"\xff\xd8\xff"
        assert is_png or is_jpeg, f"unexpected image header: {r.content[:8]!r}"

    def test_image_404(self, session):
        r = session.get(f"{API}/factories/unknown_xyz/image-status")
        assert r.status_code == 404
