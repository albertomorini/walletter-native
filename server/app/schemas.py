"""Request bodies — Email/Password are used only on the auth endpoints;
every other endpoint authenticates with the JWT in the Authorization header."""

from datetime import date
from typing import Optional

from pydantic import BaseModel


class AuthBody(BaseModel):
    Email: str
    Password: str  # plain text; the server hashes/verifies it


class TransactionBody(BaseModel):
    Amount: float  # coerced from string if needed
    Date: date  # YYYY-MM-DD; invalid values are rejected with 422
    IsOutcome: bool
    Reference: str
    id: Optional[str] = None  # null/missing -> insert a new transaction


class DeleteTransactionBody(BaseModel):
    idTransaction: str


class ImportBody(BaseModel):
    DataB64: str  # data-url of the JSON backup, e.g. "data:application/json;base64,...."
