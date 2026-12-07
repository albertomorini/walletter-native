from typing import Optional
import datetime
import decimal

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    ForeignKeyConstraint,
    Identity,
    Integer,
    Numeric,
    PrimaryKeyConstraint,
    String,
    Table,
    text,
)
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    pass


class Categories(Base):
    __tablename__ = "categories"
    __table_args__ = (PrimaryKeyConstraint("id", name="categories_pkey"),)

    id: Mapped[int] = mapped_column(
        Integer,
        Identity(
            always=True,
            start=1,
            increment=1,
            minvalue=1,
            maxvalue=2147483647,
            cycle=False,
            cache=1,
        ),
        primary_key=True,
        autoincrement=True,
    )
    env_id: Mapped[int] = mapped_column(
        Integer, nullable=False, server_default=text("0")
    )
    title: Mapped[Optional[str]] = mapped_column(String(200))
    dc: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime)
    dm: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime)
    icon: Mapped[Optional[str]] = mapped_column(String(20))
    color: Mapped[Optional[str]] = mapped_column(String(20))

    movements: Mapped[list["Movements"]] = relationship(
        "Movements", back_populates="category"
    )


class Users(Base):
    __tablename__ = "users"
    __table_args__ = (PrimaryKeyConstraint("id", name="users_pkey"),)

    id: Mapped[int] = mapped_column(
        Integer,
        Identity(
            always=True,
            start=1,
            increment=1,
            minvalue=1,
            maxvalue=2147483647,
            cycle=False,
            cache=1,
        ),
        primary_key=True,
        autoincrement=True,
    )
    username: Mapped[Optional[str]] = mapped_column(String(100))
    password: Mapped[Optional[str]] = mapped_column(String(512))
    profile_pic: Mapped[Optional[str]] = mapped_column(String(10485760))
    dc: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime)
    dm: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime)

    movements: Mapped[list["Movements"]] = relationship(
        "Movements", back_populates="owner"
    )


t_envs = Table(
    "envs",
    Base.metadata,
    Column(
        "id",
        Integer,
        Identity(
            always=True,
            start=1,
            increment=1,
            minvalue=1,
            maxvalue=2147483647,
            cycle=False,
            cache=1,
        ),
        nullable=False,
    ),
    Column("name", String(100)),
    Column("owner_id", Integer),
    ForeignKeyConstraint(["owner_id"], ["users.id"], name="envs_owner_id_fkey"),
)


class Movements(Base):
    __tablename__ = "movements"
    __table_args__ = (
        ForeignKeyConstraint(
            ["category_id"], ["categories.id"], name="movements_category_id_fkey"
        ),
        ForeignKeyConstraint(
            ["owner_id"], ["users.id"], name="movements_owner_id_fkey"
        ),
        PrimaryKeyConstraint("id", name="movements_pkey"),
    )

    id: Mapped[int] = mapped_column(
        Integer,
        Identity(
            always=True,
            start=1,
            increment=1,
            minvalue=1,
            maxvalue=2147483647,
            cycle=False,
            cache=1,
        ),
        primary_key=True,
        autoincrement=True,
    )
    owner_id: Mapped[int] = mapped_column(Integer, nullable=False)
    amount: Mapped[decimal.Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    date: Mapped[datetime.datetime] = mapped_column(DateTime, nullable=False)
    is_outcome: Mapped[bool] = mapped_column(Boolean, nullable=False)
    category_id: Mapped[int] = mapped_column(Integer, nullable=False)

    category: Mapped["Categories"] = relationship(
        "Categories", back_populates="movements"
    )
    owner: Mapped["Users"] = relationship("Users", back_populates="movements")
