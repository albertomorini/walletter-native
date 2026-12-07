# """Database operations on Postgres via SQLAlchemy."""

# import asyncio
# from datetime import UTC, datetime, timezone
# from typing import Optional

# from sqlalchemy import delete, select
# from sqlalchemy.ext.asyncio import AsyncSession

# from ..models_and_schemas.models_db import Transactions
# from ..models_and_schemas.schemas_generated import TransactionBody
# from ..security import hash_password


# async def merge_transaction(session: AsyncSession, body: TransactionBody):
#     if body.id is None:
#         trn = Transactions(**body.model_dump(exclude={"id"}))
#         trn.dc = datetime.now(UTC).replace(tzinfo=None)
#         session.add(trn)
#     else:
#         trn = await session.get(Transactions, body.id)
#         if trn is None:
#             return None
#         for key, value in body.model_dump(exclude={"id"}, exclude_unset=True).items():
#             setattr(trn, key, value)

#         trn.dc = datetime.now(UTC).replace(tzinfo=None)
#         trn.dm = datetime.now(UTC).replace(tzinfo=None)

#     await session.commit()
#     await session.refresh(trn)
#     return trn


# async def get_transactions(session: AsyncSession, userid: TransactionBody):
#     i

