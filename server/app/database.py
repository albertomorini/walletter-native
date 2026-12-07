"""Async SQLAlchemy engine and session.

The database itself is expected to already exist — we never CREATE DATABASE.
Schema is owned by Alembic (migrations/): changes go through
`alembic revision` + `alembic upgrade head`, never through this module.
"""

from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from . import config

# pool_pre_ping: transparently recycle connections dropped by the server
# (e.g. after a restart of the postgres container)
engine = create_async_engine(config.DATABASE_URL, pool_pre_ping=True)

# expire_on_commit=False: ORM objects stay usable after commit.
# Convention: always `await session.refresh(obj)` after commit to pick up
# server-side defaults (Identity ids, dc/dm set by the DB).
SessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)


async def get_session():
    """FastAPI dependency: one session per request, closed automatically."""
    async with SessionLocal() as session:
        yield session
