from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse

from . import config
from .routers import router_auth, router_envs, router_transactions


@asynccontextmanager
async def lifespan(app: FastAPI):
    yield


app = FastAPI(title="Walletter", lifespan=lifespan)

# the original server sets Access-Control-Allow-Origin: * on every response
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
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
