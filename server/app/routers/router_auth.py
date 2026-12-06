import asyncio

import jwt
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import JSONResponse
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession

from .. import config, crud, database, security
from ..schemas import AuthBody, RefreshBody


bearer = HTTPBearer(auto_error=False)


async def current_user_email(
    credentials: HTTPAuthorizationCredentials = Depends(bearer),
) -> str:
    """Resolve the JWT from the Authorization header to the user email."""
    if credentials is None:
        raise HTTPException(status_code=401, detail="Missing bearer token")
    try:
        return security.decode_token(credentials.credentials)
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")


router = APIRouter(tags=["auth"])
protected = APIRouter(
    tags=["auth"],
    dependencies=[Depends(current_user_email)],  # JWT required on all routes below
)
router.include_router(protected)


@router.post("/getAuth")
async def get_auth(
    body: AuthBody, session: AsyncSession = Depends(database.get_session)
) -> JSONResponse:
    user = await crud.get_user_by_email(session, body.email)
    # PBKDF2 verification is CPU-heavy: run it off the event loop
    ok = user is not None and await asyncio.to_thread(
        security.verify_password, body.password, user.password
    )
    if not ok:
        return JSONResponse({"usr": None})
    return JSONResponse(
        {
            "usr": {
                **crud.user_to_dict(user),
                "token": security.create_access_token(user.username),
            }
        }
    )


@router.post("/refreshToken")
async def refresh_token(
    body: RefreshBody, session: AsyncSession = Depends(database.get_session)
) -> JSONResponse:
    try:
        email = security.decode_token(body.refreshToken, expected_type="refresh")
    except jwt.PyJWTError:
        return JSONResponse({"usr": None}, status_code=401)

    user = await crud.get_user_by_email(session, email)
    if user is None:
        return JSONResponse({"usr": None}, status_code=401)

    return JSONResponse(
        {
            "usr": {
                **crud.user_to_dict(user),
                "token": security.create_access_token(user.username),
                "refreshToken": security.create_refresh_token(user.username),
            }
        }
    )


@protected.get("/user")
async def get_info_user(
    userid: int | None = None,
    useremail: str | None = None,
    session: AsyncSession = Depends(database.get_session),
):

    if userid is not None:
        user = await crud.get_info_user(session, userid)
    else:
        user = await crud.get_user_by_email(session, useremail)
    print(user)
    if user is None:
        return JSONResponse({"usr": None}, status_code=404)

    return JSONResponse({"usr": {**crud.user_to_dict(user)}})


@router.post("/user")
async def register(
    body: AuthBody, session: AsyncSession = Depends(database.get_session)
) -> JSONResponse:
    user = await crud.register_user(session, body.email, body.password)
    if user is None:  # already exists
        return JSONResponse({"usr": None}, status_code=500)
    return JSONResponse(
        {
            "usr": {
                **crud.user_to_dict(user),
                "token": security.create_access_token(user.username),
            }
        }
    )
