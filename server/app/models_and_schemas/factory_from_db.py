"""Generate Pydantic request/response models from SQLAlchemy ORM models."""

from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, create_model
from sqlalchemy import inspect as sa_inspect
from sqlalchemy.orm import DeclarativeBase

# colonne gestite dal DB: mai nel body di input
SYSTEM_COLUMNS = frozenset({"dc", "dm"})


def make_schema(
    model: type[DeclarativeBase],
    *,
    name: str,
    exclude: frozenset[str] = frozenset(),
    direction: Literal["in", "out"] = "in",
) -> type[BaseModel]:
    """Build a Pydantic model from an ORM model.

    direction="in"  → request body: SYSTEM_COLUMNS always skipped, and
                      primary keys are Optional (the DB generates them
                      on insert; the client sends an id only to update).
    direction="out" → response model: only `exclude` applies
                      (e.g. exclude={"password"} on Users).
    """
    skip = exclude | (SYSTEM_COLUMNS if direction == "in" else frozenset())
    fields = {}
    for col in sa_inspect(model).columns:
        if col.key in skip:
            continue
        py_type = col.type.python_type
        if direction == "in" and col.primary_key:
            # insert: id absent → None → DB Identity generates it
            fields[col.key] = (Optional[py_type], None)
        elif col.nullable:
            fields[col.key] = (Optional[py_type], None)
        else:
            fields[col.key] = (py_type, ...)
    return create_model(name, __config__=ConfigDict(from_attributes=True), **fields)
