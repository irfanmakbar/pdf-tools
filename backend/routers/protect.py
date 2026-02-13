import io
from fastapi import APIRouter, File, Form, UploadFile
from fastapi.responses import StreamingResponse

from services.pdf_service import protect_pdf, unlock_pdf

router = APIRouter()


@router.post("/protect")
async def protect(
    file: UploadFile = File(...),
    password: str = Form(...)
):
    content = await file.read()
    result = protect_pdf(io.BytesIO(content), password)

    return StreamingResponse(
        result,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=protected.pdf"}
    )


@router.post("/unlock")
async def unlock(
    file: UploadFile = File(...),
    password: str = Form(...)
):
    content = await file.read()
    result = unlock_pdf(io.BytesIO(content), password)

    return StreamingResponse(
        result,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=unlocked.pdf"}
    )
