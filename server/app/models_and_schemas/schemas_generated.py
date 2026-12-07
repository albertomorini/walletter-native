"""Request bodies — Email/Password are used only on the auth endpoints;
every other endpoint authenticates with the JWT in the Authorization header."""

from datetime import date
from typing import Optional

from pydantic import BaseModel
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

MovementsBody = make_schema(Movements, name="MovementsBody")
MovementsOut = make_schema(Movements, name="MovementsOut")

EnvBody = make_schema(Envs, name="EnvBody")
EnvOut = make_schema(Envs, name="EnvOut")