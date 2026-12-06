"""Database operations on Postgres via SQLAlchemy."""

import asyncio
from datetime import datetime, timezone
from typing import Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from .models_db import Users
from .security import hash_password


async def get_user_by_email(session: AsyncSession, email: str) -> Optional[Users]:
    result = await session.execute(select(Users).where(Users.username == email))
    return result.scalar_one_or_none()


async def get_all_users(session: AsyncSession):
    return await session.execute(select(Users)).scalars().all()


async def register_user(
    session: AsyncSession, email: str, password: str
) -> Optional[Users]:
    """Create the user if it does not exist yet; return None if it already exists."""
    if await get_user_by_email(session, email) is not None:
        return None
    # PBKDF2 is CPU-heavy: hash off the event loop so other requests keep running
    psw = await asyncio.to_thread(hash_password, password)
    print(psw)
    user = Users(
        username=email,
        password=psw,
        dc=datetime.now(timezone.utc).replace(tzinfo=None),
    )
    session.add(user)
    await session.commit()
    await session.refresh(user)
    return user


def user_to_dict(user: Users) -> dict:
    return {
        "email": user.username,
        "created_at": user.dc.isoformat() if user.dc else None,
    }
