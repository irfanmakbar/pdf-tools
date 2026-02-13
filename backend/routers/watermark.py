import io
from fastapi import APIRouter, File, Form, UploadFile
from fastapi.responses import StreamingResponse

from services.pdf_service import add_watermark

router = APIRouter()


@router.post("/watermark")
async def watermark(
    file: UploadFile = File(...),
    text: str = Form(...),
    font_size: int = Form(48),
    opacity: float = Form(0.3),
    rotation: int = Form(-45)
):
    content = await file.read()
    result = add_watermark(
        io.BytesIO(content),
        text=text,
        font_size=font_size,
        opacity=opacity,
        rotation=rotation
    )

    return StreamingResponse(
        result,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=watermarked.pdf"}
    )
