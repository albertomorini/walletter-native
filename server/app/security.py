"""Password hashing (PBKDF2, stdlib only) and JWT access tokens."""

import hashlib
import hmac
import secrets
from datetime import datetime, timedelta, timezone

import jwt
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from fastapi import HTTPException, Depends

from . import config

ALGORITHM = "HS256"
_PBKDF2_ITERATIONS = 200_000

ACCESS_TOKEN_EXPIRE_MINUTES = 15  # short-lived
REFRESH_TOKEN_EXPIRE_DAYS = 7  # long-lived


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac(
        "sha256", password.encode(), bytes.fromhex(salt), _PBKDF2_ITERATIONS
    )
    return f"pbkdf2_sha256${_PBKDF2_ITERATIONS}${salt}${dk.hex()}"


def verify_password(password: str, stored: str) -> bool:
    try:
        _algo, iterations, salt, hash_hex = stored.split("$")
        dk = hashlib.pbkdf2_hmac(
            "sha256", password.encode(), bytes.fromhex(salt), int(iterations)
        )
        return hmac.compare_digest(dk.hex(), hash_hex)
    except Exception:
        return False


def decode_token(token: str, expected_type: str = "access") -> str:
    """Return the user email (sub) or raise jwt.PyJWTError."""
    payload = jwt.decode(token, config.JWT_SECRET, algorithms=[ALGORITHM])
    if payload.get("type") != expected_type:
        raise jwt.InvalidTokenError(f"expected {expected_type} token")
    sub = payload.get("sub")
    if not sub:
        raise jwt.InvalidTokenError("missing sub claim")
    return sub


def _create_token(email: str, token_type: str, lifetime: timedelta) -> str:
    expire = datetime.now(timezone.utc) + lifetime
    return jwt.encode(
        {"sub": email, "type": token_type, "exp": expire},
        config.JWT_SECRET,
        algorithm=ALGORITHM,
    )


def create_access_token(email: str) -> dict:
    token = _create_token(
        email, "access", timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    return {
        "token": token,
        "tokenExpiresIn": ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    }


def create_refresh_token(email: str) -> dict:
    token = _create_token(email, "refresh", timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS))
    return {
        "refreshToken": token,
        "refreshExpiresIn": REFRESH_TOKEN_EXPIRE_DAYS * 24 * 3600,
    }

#### _________________________
bearer = HTTPBearer(auto_error=False)


async def jwt_check(
    credentials: HTTPAuthorizationCredentials = Depends(bearer),
) -> str:
    """Resolve the JWT from the Authorization header to the user email."""
    if credentials is None:
        raise HTTPException(status_code=401, detail="Missing bearer token")
    try:
        return decode_token(credentials.credentials)
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
