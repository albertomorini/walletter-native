"""Walletter server — FastAPI + PostgreSQL + JWT.

Auth endpoints (plain email/password in the body):
    POST /getAuth   {Email, Password} -> {"usr": {..., "token": "<jwt>"} | {"usr": null}}
    POST /user      {Email, Password} -> {"usr": {..., "token": "<jwt>"} | 500 {"usr": null}}

All other endpoints expect `Authorization: Bearer <jwt>` and the user is
taken from the token (no credentials in the body anymore):
    POST /transaction            {Amount, Date, IsOutcome, Reference, id?} -> {"transaction": ...}
    POST /deleteTransaction      {idTransaction}                           -> {"deleteTransaction": ...}
    POST /getAllTransaction                                            -> {"transactions": [...]}
    POST /getExistingReferences                                        -> {"singleReferences": [...]}
    POST /getExport                                                    -> JSON file download
    POST /doImport               {DataB64}                               -> {"insertedCount": n}
    GET  /                                                             -> 302 redirect to the web app
"""

import asyncio
import json
from contextlib import asynccontextmanager
from datetime import date

import jwt
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, RedirectResponse, Response
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession

from . import config, crud, database, security
from .schemas import AuthBody, DeleteTransactionBody, ImportBody, TransactionBody

@asynccontextmanager
async def lifespan(app: FastAPI):
    await database.ensure_tables()
    yield


app = FastAPI(title="Walletter", lifespan=lifespan)

# the original server sets Access-Control-Allow-Origin: * on every response
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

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


@app.get("/")
async def root() -> RedirectResponse:
    return RedirectResponse(url=config.LOCATION_WEB_APP, status_code=302)


@app.get("/health")
async def health() -> dict:
    return {"status": "ok"}


@app.post("/getAuth")
async def get_auth(body: AuthBody, session: AsyncSession = Depends(database.get_session)) -> JSONResponse:
    user = await crud.get_user_by_email(session, body.Email)
    # PBKDF2 verification is CPU-heavy: run it off the event loop
    ok = user is not None and await asyncio.to_thread(security.verify_password, body.Password, user.psw)
    if not ok:
        return JSONResponse({"usr": None})
    return JSONResponse({"usr": {**crud.user_to_dict(user), "token": security.create_access_token(user.email)}})


@app.post("/user")
async def register(body: AuthBody, session: AsyncSession = Depends(database.get_session)) -> JSONResponse:
    user = await crud.register_user(session, body.Email, body.Password)
    if user is None:  # already exists
        return JSONResponse({"usr": None}, status_code=500)
    return JSONResponse({"usr": {**crud.user_to_dict(user), "token": security.create_access_token(user.email)}})


@app.post("/transaction")
async def save_transaction(
    body: TransactionBody,
    email: str = Depends(current_user_email),
    session: AsyncSession = Depends(database.get_session),
) -> JSONResponse:
    try:
        result = await crud.save_transaction(session, email, body.model_dump())
    except ValueError as exc:
        return JSONResponse({"error": str(exc)}, status_code=400)
    return JSONResponse({"transaction": result})


@app.post("/deleteTransaction")
async def delete_transaction(
    body: DeleteTransactionBody,
    email: str = Depends(current_user_email),
    session: AsyncSession = Depends(database.get_session),
) -> JSONResponse:
    result = await crud.delete_transaction(session, email, body.idTransaction)
    if result is None:
        return JSONResponse({"deleteTransaction": None}, status_code=500)
    return JSONResponse({"deleteTransaction": result})


@app.post("/getAllTransaction")
async def get_all_transaction(
    email: str = Depends(current_user_email),
    session: AsyncSession = Depends(database.get_session),
) -> JSONResponse:
    return JSONResponse({"transactions": await crud.get_all_transactions(session, email)})


@app.post("/getExistingReferences")
async def get_existing_references(
    email: str = Depends(current_user_email),
    session: AsyncSession = Depends(database.get_session),
) -> JSONResponse:
    references = await crud.get_existing_references(session, email)
    return JSONResponse({"singleReferences": references})


@app.post("/getExport")
async def get_export(
    email: str = Depends(current_user_email),
    session: AsyncSession = Depends(database.get_session),
) -> Response:
    transactions = await crud.get_all_transactions(session, email)
    payload = json.dumps({"transactions": transactions})
    filename = f"WalletterExport_{date.today().isoformat()}.json"
    # like the Node server: the body is the raw JSON file, sent as a download
    return Response(
        content=payload,
        media_type="application/json",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@app.post("/doImport")
async def do_import(
    body: ImportBody,
    email: str = Depends(current_user_email),
    session: AsyncSession = Depends(database.get_session),
) -> JSONResponse:
    try:
        result = await crud.do_import(session, email, body.DataB64)
    except ValueError as exc:
        return JSONResponse({"error": str(exc)}, status_code=400)
    return JSONResponse(result)
