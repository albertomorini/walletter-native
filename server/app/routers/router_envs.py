from fastapi.responses import JSONResponse

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from .. import database
from ..models_and_schemas.schemas_generated import EnvBody, EnvOut
from ..security import jwt_check
from ..services.environment import *

##############

router = APIRouter(tags=["Environments"])
protected = APIRouter(
    tags=["Environments"],
    dependencies=[Depends(jwt_check)],  # JWT required on all routes below
)
router.include_router(protected)

##############


@protected.post("/env")
async def evs_merge(
    body: EnvBody, session: AsyncSession = Depends(database.get_session)
):
    cat = await merge_env(session, body)
    if cat is None:
        raise HTTPException(status_code=404, detail="Environment indicated, not found")
    return cat

@protected.get("/envs", response_model=list[EnvOut])
async def env_list(
    user_id: int,
    session: AsyncSession = Depends(database.get_session)
):
    return await get_env(session, user_id=user_id)

@protected.get("/env/{id}", response_model=EnvOut)
async def env_get(
    id: int | None = None,
    session: AsyncSession = Depends(database.get_session),
):
    return await get_env(session,id)
    

@protected.delete("/env/{id}", status_code=204)
async def env_delete(
    id: int,
    session: AsyncSession = Depends(database.get_session),
):
    xx = await get_env(session, id)
    try:
        deleted = await delete_env(session, id)
    except IntegrityError:
        raise HTTPException(
            status_code=409,
            detail="env has movements attached; delete or reassign them first",
        )
    if not deleted:
        raise HTTPException(status_code=404, detail="env not found")
    return JSONResponse({"deleted": 1, "ex_title": xx.title}, status_code=204)

