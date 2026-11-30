"""Database operations on Postgres via SQLAlchemy — port of the original mongoExecutor.js."""

import asyncio
import base64
import binascii
import json
import math
from datetime import date
from typing import Optional

from sqlalchemy import delete, insert, select
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.ext.asyncio import AsyncSession

from .models_db import WTTransaction, WTUser, new_id
from .security import hash_password

# column widths from models_db — a longer value would make Postgres reject the row
_ID_LEN = 32
_TEXT_LEN = 255


def _required(body: dict, key: str):
    try:
        return body[key]
    except (KeyError, TypeError):
        raise ValueError(f"missing field {key!r}")


def _tx_values(body: dict, email: str, tx_id: str) -> dict:
    """Validate one transaction payload and map it to WTTransaction columns."""
    reference = _required(body, "Reference")
    outcome = _required(body, "IsOutcome")
    if not isinstance(reference, str) or len(reference) > _TEXT_LEN:
        raise ValueError(f"Reference must be a string of at most {_TEXT_LEN} characters")
    if not isinstance(outcome, bool):
        raise ValueError("IsOutcome must be a boolean")
    raw_amount = _required(body, "Amount")
    try:
        amount = float(raw_amount)
    except (TypeError, ValueError):
        raise ValueError(f"invalid Amount {raw_amount!r}")
    if not math.isfinite(amount):
        raise ValueError("Amount must be a finite number")
    raw_date = _required(body, "Date")
    if isinstance(raw_date, date):
        parsed_date = raw_date
    else:
        try:
            parsed_date = date.fromisoformat(str(raw_date))
        except ValueError:
            raise ValueError(f"invalid Date {raw_date!r} (expected YYYY-MM-DD)")
    if not isinstance(tx_id, str) or len(tx_id) > _ID_LEN:
        raise ValueError(f"id must be a string of at most {_ID_LEN} characters")
    return {
        "id": tx_id,
        "Email": email,
        "Amount": amount,
        "Date": parsed_date,
        "IsOutcome": outcome,
        "Reference": reference,
    }


async def get_user_by_email(session: AsyncSession, email: str) -> Optional[WTUser]:
    result = await session.execute(select(WTUser).where(WTUser.email == email))
    return result.scalar_one_or_none()


async def register_user(session: AsyncSession, email: str, password: str) -> Optional[WTUser]:
    """Create the user if it does not exist yet; return None if it already exists.

    The INSERT ... ON CONFLICT DO NOTHING makes concurrent registrations of the
    same email safe — the unique constraint decides, no IntegrityError escapes.
    """
    if await get_user_by_email(session, email) is not None:
        return None
    # PBKDF2 is CPU-heavy: hash off the event loop so other requests keep running
    psw = await asyncio.to_thread(hash_password, password)
    stmt = (
        pg_insert(WTUser)
        .values(email=email, psw=psw, premium=False)
        .on_conflict_do_nothing(index_elements=[WTUser.email])
        .returning(WTUser)
    )
    user = (await session.execute(stmt)).scalar_one_or_none()
    await session.commit()
    return user  # None if a concurrent request registered the same email first


def user_to_dict(user: WTUser) -> dict:
    return {
        "email": user.email,
        "premium": user.premium,
        "created_at": user.created_at.isoformat() if user.created_at else None,
    }


async def save_transaction(session: AsyncSession, email: str, body: dict) -> Optional[dict]:
    """Insert or update a transaction in one atomic statement.

    Returns None (and changes nothing) when `id` exists but belongs to another user.
    """
    tx_id = body.get("id") or new_id()
    values = _tx_values(body, email, tx_id)
    stmt = (
        pg_insert(WTTransaction)
        .values(**values)
        .on_conflict_do_update(
            index_elements=[WTTransaction.id],
            set_={
                WTTransaction.Amount: values["Amount"],
                WTTransaction.Date: values["Date"],
                WTTransaction.IsOutcome: values["IsOutcome"],
                WTTransaction.Reference: values["Reference"],
            },
            where=WTTransaction.Email == email,  # never touch another user's row
        )
        .returning(WTTransaction)
    )
    tx = (await session.execute(stmt)).scalar_one_or_none()
    await session.commit()
    return tx.to_dict() if tx is not None else None


async def delete_transaction(session: AsyncSession, email: str, id_transaction: str) -> Optional[dict]:
    result = await session.execute(
        delete(WTTransaction).where(WTTransaction.id == id_transaction, WTTransaction.Email == email)
    )
    await session.commit()
    deleted = result.rowcount or 0
    if deleted == 0:
        return None
    return {"acknowledged": True, "deletedCount": deleted}


async def get_all_transactions(session: AsyncSession, email: str) -> list[dict]:
    result = await session.execute(select(WTTransaction).where(WTTransaction.Email == email))
    return [tx.to_dict() for tx in result.scalars().all()]


async def get_existing_references(session: AsyncSession, email: str) -> list[str]:
    result = await session.execute(
        select(WTTransaction.Reference).distinct().where(WTTransaction.Email == email)
    )
    return [row[0] for row in result.all()]


async def do_import(session: AsyncSession, email: str, data_b64: str) -> dict:
    """Import a JSON backup: force the Email to the current user and assign new ids."""
    # the body is a data-url: drop everything up to "base64," if present
    b64 = data_b64.partition("base64,")[2] or data_b64
    try:
        data = json.loads(base64.b64decode(b64).decode("utf-8"))
    except (binascii.Error, UnicodeDecodeError, json.JSONDecodeError) as exc:
        raise ValueError(f"Invalid backup file: {exc}")
    if not isinstance(data, dict) or not isinstance(data.get("transactions", []), list):
        raise ValueError('Invalid backup file: expected {"transactions": [...]}')

    rows = []
    for i, item in enumerate(data["transactions"]):
        try:
            rows.append(_tx_values(item, email, new_id()))
        except ValueError as exc:
            raise ValueError(f"Invalid transaction #{i + 1}: {exc}")
    if not rows:
        return {"acknowledged": True, "insertedCount": 0}
    # a single executemany INSERT instead of one round trip per row
    await session.execute(insert(WTTransaction), rows)
    await session.commit()
    return {"acknowledged": True, "insertedCount": len(rows)}
