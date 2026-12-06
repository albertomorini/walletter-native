import json
from datetime import date

from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse, Response
from sqlalchemy.ext.asyncio import AsyncSession

from .. import crud, database
from ..schemas import DeleteTransactionBody, ImportBody, TransactionBody
from .router_auth import current_user_email

router = APIRouter(tags=["transactions"])


# @router.post("/transaction")
# async def save_transaction(
#     body: TransactionBody,
#     email: str = Depends(current_user_email),
#     session: AsyncSession = Depends(database.get_session),
# ) -> JSONResponse:
#     try:
#         result = await crud.save_transaction(session, email, body.model_dump())
#     except ValueError as exc:
#         return JSONResponse({"error": str(exc)}, status_code=400)
#     return JSONResponse({"transaction": result})


# @router.post("/deleteTransaction")
# async def delete_transaction(
#     body: DeleteTransactionBody,
#     email: str = Depends(current_user_email),
#     session: AsyncSession = Depends(database.get_session),
# ) -> JSONResponse:
#     result = await crud.delete_transaction(session, email, body.idTransaction)
#     if result is None:
#         return JSONResponse({"deleteTransaction": None}, status_code=500)
#     return JSONResponse({"deleteTransaction": result})


# @router.post("/getAllTransaction")
# async def get_all_transaction(
#     email: str = Depends(current_user_email),
#     session: AsyncSession = Depends(database.get_session),
# ) -> JSONResponse:
#     return JSONResponse(
#         {"transactions": await crud.get_all_transactions(session, email)}
#     )


# @router.post("/getExistingReferences")
# async def get_existing_references(
#     email: str = Depends(current_user_email),
#     session: AsyncSession = Depends(database.get_session),
# ) -> JSONResponse:
#     references = await crud.get_existing_references(session, email)
#     return JSONResponse({"singleReferences": references})


# @router.post("/getExport")
# async def get_export(
#     email: str = Depends(current_user_email),
#     session: AsyncSession = Depends(database.get_session),
# ) -> Response:
#     transactions = await crud.get_all_transactions(session, email)
#     payload = json.dumps({"transactions": transactions})
#     filename = f"WalletterExport_{date.today().isoformat()}.json"
#     # like the Node server: the body is the raw JSON file, sent as a download
#     return Response(
#         content=payload,
#         media_type="application/json",
#         headers={"Content-Disposition": f'attachment; filename="{filename}"'},
#     )


# @router.post("/doImport")
# async def do_import(
#     body: ImportBody,
#     email: str = Depends(current_user_email),
#     session: AsyncSession = Depends(database.get_session),
# ) -> JSONResponse:
#     try:
#         result = await crud.do_import(session, email, body.DataB64)
#     except ValueError as exc:
#         return JSONResponse({"error": str(exc)}, status_code=400)
#     return JSONResponse(result)
