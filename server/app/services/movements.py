"""Database operations on Postgres via SQLAlchemy."""

from collections import UserDict
from datetime import UTC, datetime

from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from ..models_and_schemas.models_db import Movements
from ..models_and_schemas.schemas_generated import MovementsBody, MovementsOut


async def merge_movement(session: AsyncSession, body: MovementsBody, user_id: int):
    
    if body.id is None:
        trn = Movements(**body.model_dump(exclude={"id"}))
        trn.dc = datetime.now(UTC).replace(tzinfo=None)
        trn.dm = datetime.now(UTC).replace(tzinfo=None)
        trn.uc = user_id
        ## @override
        trn.owner_id = user_id ## owner cannot be different from user_id in creation
        trn.um = user_id
        session.add(trn)
    else:
        trn = await session.get(Movements, body.id)
        if trn is None:
            return None
        for key, value in body.model_dump(exclude={"id"}, exclude_unset=True).items():
            setattr(trn, key, value)

        trn.um = user_id
        trn.dm = datetime.now(UTC).replace(tzinfo=None)

    await session.commit()
    await session.refresh(trn)
    return trn


async def get_movement(session: AsyncSession, mov_id: int) -> Movements | None:
    res = await session.execute(
        select(Movements)
        .options(selectinload(Movements.category))
        .where(Movements.id == mov_id)
    )
    return res.scalar_one_or_none()


async def get_movements(session: AsyncSession, env_id: int) -> list[Movements]:
    res = await session.execute(
        select(Movements)
        .where(Movements.env_id == env_id)
        .order_by(Movements.dtm.desc())
    )
    return list(res.scalars().all())  # category arriva via relationship lazy="selectin"


async def delete_movement(session: AsyncSession, mov_id: int):
    res = await session.execute(delete(Movements).where(Movements.id==mov_id)).commit()
    return res.rowcount>0

