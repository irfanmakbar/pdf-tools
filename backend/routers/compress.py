import io
from fastapi import APIRouter, File, Form, UploadFile
from fastapi.responses import StreamingResponse

from services.pdf_service import compress_pdf

router = APIRouter()


@router.post("/compress")
async def compress(
    file: UploadFile = File(...),
    quality: str = Form("medium")
):
    content = await file.read()
    result = compress_pdf(io.BytesIO(content), quality)

    return StreamingResponse(
        result,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=compressed.pdf"}
    )
