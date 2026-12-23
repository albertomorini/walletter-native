from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, RedirectResponse
from fastapi.exceptions import RequestValidationError
from . import config
from .routers import router_auth, router_envs, router_transactions
from .database import init_schema_once, wait_for_db

@asynccontextmanager
async def lifespan(app: FastAPI):
    await wait_for_db()
    await init_schema_once()
    yield
    print("FastAPI server closed")

async def validation_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
    errors = [
        f"{'.'.join(str(p) for p in e['loc'][1:])}: {e['msg'].removeprefix('Value error, ')}"
        for e in exc.errors()
    ]
    return JSONResponse(
        status_code=422,
        content={"errore": errors[0] if len(errors) == 1 else errors},
    )


app = FastAPI(title="Walletter", lifespan=lifespan)
app.add_exception_handler(RequestValidationError, validation_handler)


# the original server sets Access-Control-Allow-Origin: * on every response
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
    allow_credentials=True
)

app.include_router(router_auth.router)
app.include_router(router_transactions.router)
app.include_router(router_envs.router)


@app.get("/")
async def root() -> RedirectResponse:
    return RedirectResponse(url=config.LOCATION_WEB_APP, status_code=302)


@app.get("/health")
async def health() -> dict:
    return {"status": "ok"}
