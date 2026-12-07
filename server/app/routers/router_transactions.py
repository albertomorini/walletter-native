from fastapi.responses import JSONResponse
from turtle import getcanvas

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from .. import database
from ..models_and_schemas.schemas_generated import CategoryBody, CategoryOut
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
