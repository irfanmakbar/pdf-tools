import io
from fastapi import APIRouter, File, UploadFile

from services.pdf_service import extract_text

router = APIRouter()


@router.post("/extract-text")
async def extract(file: UploadFile = File(...)):
    content = await file.read()
    pages = extract_text(io.BytesIO(content))
    return {"pages": pages}
