from typing import List
from fastapi.responses import JSONResponse
from turtle import getcanvas

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.ext.asyncio.base import asyncstartablecontext

from ..services.user import get_user_by_email

from ..services.movements import get_movement, get_movements, merge_movement

from .. import database
from ..models_and_schemas.schemas_generated import CategoryBody, CategoryOut, MovementsBody, MovementsOut
from ..security import jwt_check
from ..services.category import *

##############

router = APIRouter(tags=["transactions"])
protected = APIRouter(
    tags=["transactions"],
    dependencies=[Depends(jwt_check)],  # JWT required on all routes below
)
router.include_router(protected)

##############


@protected.post("/category")
async def category_merge(
    body: CategoryBody, session: AsyncSession = Depends(database.get_session)
):
    cat = await merge_category(session, body)
    if cat is None:
        raise HTTPException(status_code=404, detail="Category indicated, not found")
    return cat


@protected.get("/category", response_model=list[CategoryOut])
async def categories_list(
    session: AsyncSession = Depends(database.get_session),
):
    return await get_categories(session)


@protected.get("/category/{id}", response_model=CategoryOut)
async def category_get(
    id: int,
    session: AsyncSession = Depends(database.get_session),
):
    cat = await get_category(session, id)
    if cat is None:
        raise HTTPException(status_code=404, detail="category not found")
    return cat


@protected.delete("/category/{id}", status_code=204)
async def category_delete(
    id: int,
    session: AsyncSession = Depends(database.get_session),
):
    xx = await get_category(session, id)
    try:
        deleted = await delete_category(session, id)
    except IntegrityError:
        raise HTTPException(
            status_code=409,
            detail="category has movements attached; delete or reassign them first",
        )
    if not deleted:
        raise HTTPException(status_code=404, detail="category not found")
    return JSONResponse({"deleted": 1, "ex_title": xx.title}, status_code=200)


@protected.get("/movements",response_model=list[MovementsOut])
async def movements_get(env_id:int,session: AsyncSession = Depends(database.get_session)):
    xx = await get_movements(session,env_id)
    return JSONResponse(xx)

@protected.get("/movement/{id}",response_model=MovementsOut)
async def movement_get(id:int, session: AsyncSession=Depends(database.get_session)):
    x = await get_movement(session, id)
    return JSONResponse(x)

@protected.post("/movement", response_model=MovementsOut)
async def movement_merge(
    body: MovementsBody,
    user_email: str = Depends(jwt_check),
    session: AsyncSession = Depends(database.get_session),
):
    user = await get_user_by_email(session, user_email)
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")

    return await merge_movement(session, body, user.id)