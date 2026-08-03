import io
from fastapi import APIRouter, File, UploadFile

from api_utils import read_upload, run_processing
from services.pdf_service import extract_text

router = APIRouter()


@router.post("/extract-text")
async def extract(file: UploadFile = File(...)):
    content = await read_upload(file)
    pages = await run_processing(extract_text, io.BytesIO(content))
    return {"pages": pages}
