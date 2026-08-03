import io
from fastapi import APIRouter, File, Form, UploadFile
from fastapi.responses import StreamingResponse

from api_utils import read_upload, run_processing
from services.pdf_service import split_pdf

router = APIRouter()


@router.post("/split")
async def split(
    file: UploadFile = File(...),
    ranges: str = Form(...)
):
    content = await read_upload(file)
    page_ranges = [r.strip() for r in ranges.split(",")]

    result = await run_processing(split_pdf, io.BytesIO(content), page_ranges)

    return StreamingResponse(
        result,
        media_type="application/zip",
        headers={"Content-Disposition": "attachment; filename=split_pages.zip"}
    )
