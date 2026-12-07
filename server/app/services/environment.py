"""Database operations on Postgres via SQLAlchemy."""


from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from ..models_and_schemas.models_db import Envs
from ..models_and_schemas.schemas_generated import EnvBody


async def merge_env(session: AsyncSession, body: EnvBody):
    if body.id is None:
        dummy = Envs(**body.model_dump(exclude={"id"}))
        session.add(dummy)
    else:
        dummy = await session.get(Envs, body.id)
        if dummy is None:
            return None

        for key, value in body.model_dump(exclude={"id"}, exclude_unset=True).items():
            setattr(dummy, key, value)

        return dummy


async def get_env(session: AsyncSession, id: int | None = None) -> list[Envs]:
    if id is None:
        res = await session.execute(select(Envs))
        return list(res.scalars().all())
    else:
        res = await session.execute(select(Envs).where(Envs.id == id))
        return res.scalar_one_or_none()


async def delete_env(session: AsyncSession, id):
    x = await session.execute(delete(Envs).where(Envs.id == id)).commit()
    return x.rowcount > 0
