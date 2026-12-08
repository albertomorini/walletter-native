"""Request bodies — Email/Password are used only on the auth endpoints;
every other endpoint authenticates with the JWT in the Authorization header."""


import datetime as dt

from pydantic import BaseModel,field_validator
from .factory_from_db import make_schema
from .models_db import *

class AuthBody(BaseModel):
    email: str
    password: str  # plain text; the server hashes/verifies it


class RefreshBody(BaseModel):
    refreshToken: str


# CREATE/UPDATE: il client manda solo questi, niente id (lo genera il DB)
CategoryBody = make_schema(Categories, name="CategoryBody", exclude={"dc", "dm"})
# READ: tutto, per la response (from_attributes già attivo)
CategoryOut = make_schema(Categories, name="CategoryOut")

UserOut: type[BaseModel] = make_schema(Users, name="User")


class MovementsBody(make_schema(Movements, name="MovementsBody",exclude={"dc","dm","uc","um"})):
    @field_validator("date", mode="before")
    @classmethod
    def normalize_date(cls, v):
        if isinstance(v, dt.datetime):
            return v
        if isinstance(v, str):
            try:
                return dt.datetime.fromisoformat(v)
            except ValueError:
                return dt.datetime.strptime(v, "%Y%m%d")
        raise ValueError(f"Formato data non valido, usa ISO (2026-06-06): {v!r}")

    @field_validator("date")
    @classmethod
    def make_naive(cls, v: dt.datetime) -> dt.datetime:
        if v.tzinfo is not None:
            v = v.astimezone(dt.UTC).replace(tzinfo=None)
        return v


MovementsOut = make_schema(Movements, name="MovementsOut")

EnvBody = make_schema(Envs, name="EnvBody")
EnvOut = make_schema(Envs, name="EnvOut")