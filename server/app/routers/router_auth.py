import asyncio

import jwt
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import JSONResponse
from sqlalchemy.ext.asyncio import AsyncSession

from .. import database, security
from ..models_and_schemas.schemas_generated import AuthBody, RefreshBody, UserOut
from ..security import jwt_check
from ..services import user

router = APIRouter(tags=["auth"])
protected = APIRouter(
    tags=["auth"],
    dependencies=[Depends(jwt_check)],  # JWT required on all routes below
)
router.include_router(protected)


@router.post("/auth")
async def auth_get_jwt(
    body: AuthBody, session: AsyncSession = Depends(database.get_session)
) -> JSONResponse:
    x = await user.get_user_by_email(session, body.email)
    # PBKDF2 verification is CPU-heavy: run it off the event loop
    ok = x is not None and await asyncio.to_thread(
        security.verify_password, body.password, x.password
    )
    if x is not None and not ok: ## user ok, psw ko -> 401
        return JSONResponse({"usr":None}, status_code=401) 
    elif not ok: ## other cases if not ok 404
        return JSONResponse({"usr": None}, status_code=404)

    access = security.create_access_token(x.username)
    refresh = security.create_refresh_token(x.username)
    return JSONResponse(
        {
            "usr": {
                "email": x.username,
                "createdAt": x.dc.isoformat() if x.dc else None,
                **access,  # token, tokenExpiresIn
                **refresh,  # refreshToken, refreshExpiresIn
            }
        }
    )


@router.post("/refresh_auth_token")
async def refresh_auth_token(
    body: RefreshBody, session: AsyncSession = Depends(database.get_session)
) -> JSONResponse:
    try:
        email = security.decode_token(body.refreshToken, expected_type="refresh")
    except jwt.PyJWTError:
        return JSONResponse({"usr": None}, status_code=401)

    x = await user.get_user_by_email(session, email)
    if x is None:
        return JSONResponse({"usr": None}, status_code=401)

    return JSONResponse(
        {
            "usr": {
                "email": x.username,
                **security.create_access_token(x.username),
                **security.create_refresh_token(x.username)
            }
        }
    )


### __________________________________________________________________________________________________ ##

"""
Get info about user
"""


@protected.get("/user", response_model=UserOut)
async def get_info_user(
    userid: int | None = None,
    useremail: str | None = None,
    session: AsyncSession = Depends(database.get_session),
):
    if userid is not None:
        usr = await user.get_info_user(session, userid)
    elif useremail is not None:
        usr = await user.get_user_by_email(session, useremail)
    else:
        raise HTTPException(status_code=400, detail="userid or useremail required")

    if usr is None:
        raise HTTPException(status_code=404, detail="user not found")

    return usr  # FastAPI: Users → UserOut (from_attributes) → JSON


@router.post("/user", response_model=UserOut)
async def register_new_user(
    body: AuthBody, session: AsyncSession = Depends(database.get_session)
) -> JSONResponse:
    x = await user.register_user(session, body.email, body.password)
    print(x)
    if x is None:  # already exists
        return JSONResponse({"usr": None}, status_code=500)

    access = security.create_access_token(x.username)
    refresh = security.create_refresh_token(x.username)
    return JSONResponse(
        {
            "usr": {
                "email": x.username,
                "createdAt": x.dc.isoformat(),
                **access,  # token, tokenExpiresIn
                **refresh,  # refreshToken, refreshExpiresIn
            }
        }
    )
