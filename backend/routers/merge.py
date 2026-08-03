import io

from fastapi import APIRouter, File, UploadFile
from fastapi.responses import StreamingResponse

from api_utils import read_uploads, run_processing
from services.pdf_service import merge_pdfs

router = APIRouter()


@router.post("/merge")
async def merge(files: list[UploadFile] = File(...)):
    contents = await read_uploads(files, minimum=2)
    result = await run_processing(merge_pdfs, [io.BytesIO(content) for content in contents])

    return StreamingResponse(
        result,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=merged.pdf"}
    )
