from typing import Optional
import datetime
import decimal

from sqlalchemy import Boolean, DateTime, ForeignKeyConstraint, Identity, Integer, Numeric, PrimaryKeyConstraint, String, text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship

class Base(DeclarativeBase):
    pass


class Categories(Base):
    __tablename__ = 'categories'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='categories_pkey'),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    env_id: Mapped[int] = mapped_column(Integer, nullable=False, server_default=text('0'))
    title: Mapped[Optional[str]] = mapped_column(String(200))
    dc: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime)
    dm: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime)
    icon: Mapped[Optional[str]] = mapped_column(String(20))
    color: Mapped[Optional[str]] = mapped_column(String(20))

    movements: Mapped[list['Movements']] = relationship('Movements', back_populates='category')


class Users(Base):
    __tablename__ = 'users'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='users_pkey'),
    )

    id: Mapped[int] = mapped_column(Integer, Identity(always=True, start=1, increment=1, minvalue=1, maxvalue=2147483647, cycle=False, cache=1), primary_key=True, autoincrement=True)
    username: Mapped[Optional[str]] = mapped_column(String(100))
    password: Mapped[Optional[str]] = mapped_column(String(512))
    profile_pic: Mapped[Optional[str]] = mapped_column(String(10485760))
    dc: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime)
    dm: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime)

    envs: Mapped[list['Envs']] = relationship('Envs', back_populates='owner')
    association_env_user: Mapped[list['AssociationEnvUser']] = relationship('AssociationEnvUser', back_populates='users')
    movements_owner: Mapped[list['Movements']] = relationship('Movements', foreign_keys='[Movements.owner_id]', back_populates='owner')
    movements_uc: Mapped[list['Movements']] = relationship('Movements', foreign_keys='[Movements.uc]', back_populates='users')
    movements_um: Mapped[list['Movements']] = relationship('Movements', foreign_keys='[Movements.um]', back_populates='users_')


class Envs(Base):
    __tablename__ = 'envs'
    __table_args__ = (
        ForeignKeyConstraint(['owner_id'], ['users.id'], name='envs_owner_id_fkey'),
        PrimaryKeyConstraint('id', name='envs_pkey')
    )

    id: Mapped[int] = mapped_column(Integer, Identity(start=1, increment=1, minvalue=1, maxvalue=2147483647, cycle=False, cache=1), primary_key=True, autoincrement=True)
    name: Mapped[Optional[str]] = mapped_column(String(100))
    owner_id: Mapped[Optional[int]] = mapped_column(Integer)

    owner: Mapped[Optional['Users']] = relationship('Users', back_populates='envs')
    association_env_user: Mapped[list['AssociationEnvUser']] = relationship('AssociationEnvUser', back_populates='envs')
    movements: Mapped[list['Movements']] = relationship('Movements', back_populates='envs')


class AssociationEnvUser(Base):
    __tablename__ = 'association_env_user'
    __table_args__ = (
        ForeignKeyConstraint(['id_env'], ['envs.id'], onupdate='CASCADE', name='fk_env'),
        ForeignKeyConstraint(['id_user'], ['users.id'], onupdate='CASCADE', name='fk_usr'),
        PrimaryKeyConstraint('id', name='association_env_user_pkey')
    )

    id: Mapped[int] = mapped_column(Integer, Identity(start=1, increment=1, minvalue=1, maxvalue=2147483647, cycle=False, cache=1), primary_key=True, autoincrement=True)
    id_user: Mapped[Optional[int]] = mapped_column(Integer)
    id_env: Mapped[Optional[int]] = mapped_column(Integer)
    dc: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('now()'))

    envs: Mapped[Optional['Envs']] = relationship('Envs', back_populates='association_env_user')
    users: Mapped[Optional['Users']] = relationship('Users', back_populates='association_env_user')


class Movements(Base):
    __tablename__ = 'movements'
    __table_args__ = (
        ForeignKeyConstraint(['category_id'], ['categories.id'], name='movements_category_id_fkey'),
        ForeignKeyConstraint(['id_env'], ['envs.id'], ondelete='CASCADE', onupdate='CASCADE', name='fk_env_mov'),
        ForeignKeyConstraint(['owner_id'], ['users.id'], name='movements_owner_id_fkey'),
        ForeignKeyConstraint(['uc'], ['users.id'], onupdate='CASCADE', name='fk_uc'),
        ForeignKeyConstraint(['um'], ['users.id'], onupdate='CASCADE', name='fk_um'),
        PrimaryKeyConstraint('id', name='movements_pkey')
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    owner_id: Mapped[int] = mapped_column(Integer, nullable=False)
    amount: Mapped[decimal.Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    date: Mapped[datetime.datetime] = mapped_column(DateTime, nullable=False)
    is_outcome: Mapped[bool] = mapped_column(Boolean, nullable=False)
    category_id: Mapped[int] = mapped_column(Integer, nullable=False)
    dc: Mapped[datetime.datetime] = mapped_column(DateTime, nullable=False)
    dm: Mapped[datetime.datetime] = mapped_column(DateTime, nullable=False)
    uc: Mapped[int] = mapped_column(Integer, nullable=False)
    um: Mapped[int] = mapped_column(Integer, nullable=False)
    id_env: Mapped[int] = mapped_column(Integer, nullable=False)
    title: Mapped[Optional[str]] = mapped_column(String(250))

    category: Mapped['Categories'] = relationship('Categories', back_populates='movements')
    envs: Mapped['Envs'] = relationship('Envs', back_populates='movements')
    owner: Mapped['Users'] = relationship('Users', foreign_keys=[owner_id], back_populates='movements_owner')
    users: Mapped['Users'] = relationship('Users', foreign_keys=[uc], back_populates='movements_uc')
    users_: Mapped['Users'] = relationship('Users', foreign_keys=[um], back_populates='movements_um')
