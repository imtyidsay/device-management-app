import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

import database
import main
from database import Base

TEST_DATABASE_URL = "sqlite:///./test_devices.db"
test_engine = create_engine(TEST_DATABASE_URL, connect_args={"check_same_thread": False})
TestSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)


@pytest.fixture(autouse=True)
def _setup_db():
    Base.metadata.create_all(bind=test_engine)
    yield
    Base.metadata.drop_all(bind=test_engine)


def override_get_db():
    db = TestSessionLocal()
    try:
        yield db
    finally:
        db.close()


main.app.dependency_overrides[database.get_db] = override_get_db
client = TestClient(main.app)


def test_create_and_list_device():
    res = client.post("/api/devices", json={"name": "ノートPC-01"})
    assert res.status_code == 201
    body = res.json()
    assert body["name"] == "ノートPC-01"
    assert body["status"] == "available"

    res = client.get("/api/devices")
    assert res.status_code == 200
    assert len(res.json()) == 1


def test_update_device():
    created = client.post("/api/devices", json={"name": "モニタ-01"}).json()
    device_id = created["id"]

    res = client.put(
        f"/api/devices/{device_id}",
        json={"name": "モニタ-02", "location": "3F", "status": "in_use"},
    )
    assert res.status_code == 200
    body = res.json()
    assert body["name"] == "モニタ-02"
    assert body["location"] == "3F"
    assert body["status"] == "in_use"


def test_update_status():
    created = client.post("/api/devices", json={"name": "プリンタ-01"}).json()
    device_id = created["id"]

    res = client.patch(f"/api/devices/{device_id}/status", json={"status": "maintenance"})
    assert res.status_code == 200
    assert res.json()["status"] == "maintenance"


def test_delete_device():
    created = client.post("/api/devices", json={"name": "キーボード-01"}).json()
    device_id = created["id"]

    res = client.delete(f"/api/devices/{device_id}")
    assert res.status_code == 204

    res = client.get(f"/api/devices/{device_id}")
    assert res.status_code == 404


def test_create_device_missing_name_returns_422():
    res = client.post("/api/devices", json={})
    assert res.status_code == 422


def test_get_missing_device_returns_404():
    res = client.get("/api/devices/9999")
    assert res.status_code == 404
