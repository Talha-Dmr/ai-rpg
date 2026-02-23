# RPG Platform API

FastAPI backend for the RPG platform. Built with Supabase (Postgres + Auth + Storage) and FastAPI for custom business logic.

## Prerequisites

- Python 3.12+
- [uv](https://docs.astral.sh/uv/) package manager
- [Supabase CLI](https://supabase.com/docs/guides/local-development)

## Quick Start

### 1. Install Dependencies

```bash
cd apps/api
uv sync
```

### 2. Set Up Environment

```bash
cp .env.example .env
# Edit .env with your values
```

### 3. Start Local Supabase

```bash
# From project root
supabase start
```

This will output your local Supabase credentials. Update your `.env` file with:

- `SUPABASE_URL` - API URL (usually http://127.0.0.1:54321)
- `SUPABASE_ANON_KEY` - Anonymous key
- `SUPABASE_SERVICE_ROLE_KEY` - Service role key
- `SUPABASE_JWT_SECRET` - JWT secret

### 4. Run Database Migrations

```bash
supabase db reset
```

### 5. Start the API Server

```bash
cd apps/api
uv run uvicorn app.main:app --reload
```

The API will be available at http://localhost:8000

## API Documentation

- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc
- OpenAPI JSON: http://localhost:8000/openapi.json

## Development

### Run Tests

```bash
uv run pytest tests/ -v
```

### Run Tests with Coverage

```bash
uv run pytest tests/ -v --cov=app
```

### Lint and Format

```bash
uv run ruff format .
uv run ruff check .
```

### Type Check

```bash
uv run mypy app/
```

## Project Structure

```
apps/api/
├── app/
│   ├── __init__.py
│   ├── main.py           # FastAPI app factory
│   ├── config.py         # Settings (Pydantic)
│   ├── core/
│   │   ├── config.py     # Configuration
│   │   ├── exceptions.py # Custom exceptions
│   │   ├── middleware.py # Request ID, logging
│   │   ├── security.py   # JWT validation
│   │   └── database.py   # Supabase client
│   ├── models/           # Pydantic schemas
│   ├── routers/          # API routers
│   ├── services/         # Business logic
│   └── utils/            # Utilities
├── tests/
│   ├── conftest.py       # Test fixtures
│   └── test_*.py         # Test files
├── pyproject.toml
├── Dockerfile
└── README.md
```

## Docker

Build and run with Docker:

```bash
docker build -t rpg-api .
docker run -p 8000:8000 --env-file .env rpg-api
```

## Endpoints

| Method | Path     | Description         |
| ------ | -------- | ------------------- |
| GET    | /health  | Health check        |
| GET    | /api/v1/ | API info            |
| GET    | /docs    | Swagger UI          |
| GET    | /redoc   | ReDoc documentation |

## License

MIT
