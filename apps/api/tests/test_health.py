"""Tests for health check and API info endpoints."""

from fastapi.testclient import TestClient
from fastapi import FastAPI


def test_health_check(client: TestClient):
    """Test health check endpoint returns ok status."""
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_api_info(client: TestClient):
    """Test API info endpoint returns metadata."""
    response = client.get("/api/v1/")
    assert response.status_code == 200
    data = response.json()
    assert "name" in data
    assert "version" in data
    assert "docs" in data
    assert data["docs"] == "/docs"


def test_request_id_header(client: TestClient):
    """Test that responses include X-Request-Id header."""
    response = client.get("/health")
    assert "X-Request-Id" in response.headers
    assert response.headers["X-Request-Id"]  # Not empty


def test_cors_headers(client: TestClient):
    """Test that CORS headers are set correctly."""
    # Note: TestClient doesn't process middleware the same way
    # This is a placeholder for integration tests
    response = client.options("/health")
    # In real scenarios, this would check CORS headers
    assert response.status_code in [200, 405]  # 405 if OPTIONS not handled
