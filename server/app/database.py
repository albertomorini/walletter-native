"""Async SQLAlchemy engine and session.

The database itself is expected to already exist — we never CREATE DATABASE.
Only the tables are ensured at startup (see ensure_tables).
"""

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase

from . import config


class Base(DeclarativeBase):
    pass


# pool_pre_ping: transparently recycle connections dropped by the server (e.g. after a restart)
engine = create_async_engine(config.DATABASE_URL, pool_pre_ping=True)
SessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)


async def ensure_tables() -> None:
    """Create the tables at startup if they do not exist yet."""
    from . import models_db  # noqa: F401 — registers the tables on Base.metadata

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


async def get_session():
    async with SessionLocal() as session:
        yield session
