"""Async SQLAlchemy engine and session.

The database itself is expected to already exist — we never CREATE DATABASE.
Schema is created one-shot at startup from database/init.sql (init_schema_once).
"""

import asyncio
from pathlib import Path

from sqlalchemy import text
from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from . import config

# pool_pre_ping: recycle connections dropped by the server
engine = create_async_engine(config.DATABASE_URL, pool_pre_ping=True)

# expire_on_commit=False: ORM objects stay usable after commit.
SessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

INIT_SQL_PATH = Path(__file__).resolve().parents[1] / "database" / "init.sql"


async def get_session():
    """FastAPI dependency: one session per request, closed automatically."""
    async with SessionLocal() as session:
        yield session


async def wait_for_db(retries: int = 30, delay: float = 2.0) -> None:
    """Wait until Postgres accepts connections (container just started)."""
    for attempt in range(1, retries + 1):
        try:
            async with engine.connect() as conn:
                await conn.execute(text("SELECT 1"))
            return
        except Exception:
            if attempt == retries:
                raise
            await asyncio.sleep(delay)


async def init_schema_once() -> None:
    """One-shot: create the schema from database/init.sql only if tables are missing."""
    async with engine.begin() as conn:
        exists = await conn.scalar(text("SELECT to_regclass('public.users')"))
        if exists:
            return
        for stmt in INIT_SQL_PATH.read_text(encoding="utf-8").split(";"):
            if stmt.strip():
                await conn.execute(text(stmt))