import io
from fastapi import APIRouter, File, UploadFile
from fastapi.responses import StreamingResponse

from services.pdf_service import merge_pdfs

router = APIRouter()


@router.post("/merge")
async def merge(files: list[UploadFile] = File(...)):
    if len(files) < 2:
        return {"error": "At least 2 PDF files are required"}

    streams = []
    for f in files:
        content = await f.read()
        streams.append(io.BytesIO(content))

    result = merge_pdfs(streams)

    return StreamingResponse(
        result,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=merged.pdf"}
    )
