"""Postgres tables. Column names keep the original Mongo field names."""

import uuid
from datetime import date, datetime

from sqlalchemy import Boolean, Date, DateTime, Float, String, func
from sqlalchemy.orm import Mapped, mapped_column

from .database import Base


def new_id() -> str:
    # 32-char hex, standing in for the Mongo ObjectId string
    return uuid.uuid4().hex


class WTUser(Base):
    __tablename__ = "WT_USERS"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    psw: Mapped[str] = mapped_column(String(255), nullable=False)  # password hash
    premium: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())


class WTTransaction(Base):
    __tablename__ = "WT_TRANSACTIONS"

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=new_id)
    Email: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    Amount: Mapped[float] = mapped_column(Float, nullable=False)
    Date: Mapped[date] = mapped_column(Date, nullable=False)
    IsOutcome: Mapped[bool] = mapped_column(Boolean, nullable=False)
    Reference: Mapped[str] = mapped_column(String(255), nullable=False)

    def to_dict(self) -> dict:
        # same shape the Mongo server returned (_id + original field names)
        return {
            "_id": self.id,
            "Email": self.Email,
            "Amount": self.Amount,
            "Date": self.Date.isoformat(),
            "IsOutcome": self.IsOutcome,
            "Reference": self.Reference,
        }
