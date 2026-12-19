"""Database operations on Postgres via SQLAlchemy."""


from sqlalchemy import delete, select, insert
from sqlalchemy.ext.asyncio import AsyncSession

from ..models_and_schemas.models_db import AssociationEnvUser, Envs
from ..models_and_schemas.schemas_generated import EnvBody


async def merge_env(session: AsyncSession, body: EnvBody) -> Envs | None:
    data = body.model_dump(
        exclude={"id"},
        exclude_unset=True,
    )

    if body.id is None:
        dummy = Envs(**data)
        session.add(dummy)
        await session.flush()
        await session.execute(
            insert(AssociationEnvUser).values(id_env=dummy.id, id_user =data.pop("owner_id"))
        )
    else:
        dummy = await session.get(Envs, body.id)
        if dummy is None:
            return None

        for key, value in data.items():
            setattr(dummy, key, value)

    await session.commit()
    await session.refresh(dummy)  # Loads the generated id and database defaults
    return dummy


async def get_env(session: AsyncSession, id: int | None = None, user_id: int | None = None) -> list[Envs]:
    if id is None:
        query = (
            select(Envs).join(
                AssociationEnvUser, AssociationEnvUser.id_env == Envs.id
            ).where(AssociationEnvUser.id_user == user_id)
        )
        res = await session.execute(query)
        return list(res.scalars().all())
    else:
        res = await session.execute(select(Envs).where(Envs.id == id))
        return res.scalar_one_or_none()


async def delete_env(session: AsyncSession, id):
    x = await session.execute(delete(Envs).where(Envs.id == id)).commit()
    return x.rowcount > 0
