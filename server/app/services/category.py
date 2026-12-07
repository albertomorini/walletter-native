"""Database operations on Postgres via SQLAlchemy."""

import asyncio
from datetime import datetime, timezone
from typing import Optional

from sqlalchemy import select, delete
from sqlalchemy.ext.asyncio import AsyncSession

from ..models_and_schemas.models_db import Categories
from ..security import hash_password
from ..models_and_schemas.schemas_generated import Categories, CategoryBody

from datetime import datetime, timezone, UTC


async def merge_category(
    session: AsyncSession, body: CategoryBody
) -> Optional[Categories]:
    if body.id is None:
        cat = Categories(**body.model_dump(exclude={"id"}))
        cat.dc = datetime.now(UTC).replace(tzinfo=None)
        session.add(cat)
    else:
        cat = await session.get(Categories, body.id)
        if cat is None:
            return None
        for key, value in body.model_dump(exclude={"id"}, exclude_unset=True).items():
            setattr(cat, key, value)

        cat.dc = datetime.now(UTC).replace(tzinfo=None)
        cat.dm = datetime.now(UTC).replace(tzinfo=None)

    await session.commit()
    await session.refresh(cat)
    return cat


async def get_category(session: AsyncSession, cat_id: int) -> Categories | None:
    result = await session.execute(select(Categories).where(Categories.id == cat_id))
    return result.scalar_one_or_none()


async def get_categories(session: AsyncSession) -> list[Categories]:
    result = await session.execute(select(Categories))
    return list(result.scalars().all())


async def delete_category(session: AsyncSession, id):
    result = await session.execute(delete(Categories).where(Categories.id == id))
    await session.commit()
    return result.rowcount > 0
