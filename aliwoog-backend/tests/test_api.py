import os
import pytest
from io import BytesIO
from PIL import Image
from fastapi.testclient import TestClient

os.environ["DATABASE_URL"] = "sqlite:///./test_aliwoog.db"
os.environ["ADMIN_USERNAME"] = "marie-pierre"
os.environ["ADMIN_PASSWORD"] = "test-password-123"
os.environ["JWT_SECRET"] = "test-secret-key"

from app.database import Base, engine  # noqa: E402
from app.main import app  # noqa: E402

client = TestClient(app)


@pytest.fixture(autouse=True)
def reset_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


def get_admin_headers() -> dict:
    res = client.post(
        "/api/admin/login",
        json={"username": "marie-pierre", "password": "test-password-123"},
    )
    assert res.status_code == 200
    token = res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_health_and_empty_catalog():
    health = client.get("/health")
    assert health.status_code == 200
    assert health.json()["atelier"] == "ALIWOOG atelier"

    catalog = client.get("/api/oeuvres")
    assert catalog.status_code == 200
    assert catalog.json() == []


def test_admin_crud_and_whatsapp_link():
    # Accès refusé sans token
    unauthorized = client.post(
        "/api/admin/oeuvres",
        json={
            "ref": "ALW-100",
            "titre": "Test Sans Auth",
            "collection": "Masques & Matière",
        },
    )
    assert unauthorized.status_code in (401, 403)

    headers = get_admin_headers()

    # Création
    create_res = client.post(
        "/api/admin/oeuvres",
        headers=headers,
        json={
            "ref": "ALW-100",
            "titre": "Masque Doré Test",
            "collection": "Masques & Matière",
            "dimensions": "50 × 35 cm",
            "materiaux": "Maille et bois",
            "statut": "disponible",
            "featured": True,
        },
    )
    assert create_res.status_code == 201
    created = create_res.json()
    oeuvre_id = created["id"]
    assert "https://wa.me/237696855988?text=" in created["whatsapp_url"]
    assert "Masque%20Dor%C3%A9%20Test" in created["whatsapp_url"]

    # Filtrage public
    filtered = client.get("/api/oeuvres", params={"collection": "Masques & Matière", "q": "Doré"})
    assert filtered.status_code == 200
    assert len(filtered.json()) == 1

    # Mise à jour du statut
    statut_res = client.patch(
        f"/api/admin/oeuvres/{oeuvre_id}/statut",
        headers=headers,
        json={"statut": "vendue"},
    )
    assert statut_res.status_code == 200
    assert statut_res.json()["statut"] == "vendue"

    # Modification complète
    update_res = client.put(
        f"/api/admin/oeuvres/{oeuvre_id}",
        headers=headers,
        json={"titre": "Masque Doré Modifié", "prix": 85000},
    )
    assert update_res.status_code == 200
    assert update_res.json()["titre"] == "Masque Doré Modifié"
    assert update_res.json()["prix"] == 85000

    # Suppression
    delete_res = client.delete(f"/api/admin/oeuvres/{oeuvre_id}", headers=headers)
    assert delete_res.status_code == 204

    after_delete = client.get(f"/api/oeuvres/{oeuvre_id}")
    assert after_delete.status_code == 404


def test_upload_image_and_error_cases():
    headers = get_admin_headers()

    # 1. Mauvais identifiants -> 401
    bad_login = client.post(
        "/api/admin/login",
        json={"username": "marie-pierre", "password": "wrong-password"},
    )
    assert bad_login.status_code == 401

    # 2. Upload d'une vraie image (convertie en WebP) -> 200
    img_buffer = BytesIO()
    Image.new("RGB", (100, 100), color="red").save(img_buffer, format="PNG")
    img_buffer.seek(0)

    upload_res = client.post(
        "/api/admin/upload",
        headers=headers,
        files={"file": ("test.png", img_buffer, "image/png")},
    )
    assert upload_res.status_code == 200
    assert upload_res.json()["image_url"].startswith("/uploads/")
    assert upload_res.json()["image_url"].endswith(".webp")

    # 3. Upload d'un fichier non-image -> 400
    bad_upload = client.post(
        "/api/admin/upload",
        headers=headers,
        files={"file": ("notes.txt", b"bonjour", "text/plain")},
    )
    assert bad_upload.status_code == 400

    # 4. Doublon de référence -> 409
    payload = {
        "ref": "ALW-200",
        "titre": "Œuvre Doublon",
        "collection": "Masques & Matière",
    }
    assert client.post("/api/admin/oeuvres", headers=headers, json=payload).status_code == 201
    assert client.post("/api/admin/oeuvres", headers=headers, json=payload).status_code == 409
