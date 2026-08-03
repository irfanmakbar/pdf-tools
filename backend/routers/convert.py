import io
from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from fastapi.responses import StreamingResponse

from api_utils import read_upload, read_uploads, run_processing
from services.convert_service import word_to_pdf, pdf_to_word, excel_to_pdf, pptx_to_pdf
from services.image_service import images_to_pdf, pdf_to_images
from services.pdf_service import rotate_pdf, add_page_numbers

router = APIRouter()


@router.post("/convert/word-to-pdf")
async def convert_word_to_pdf(file: UploadFile = File(...)):
    content = await read_upload(file)
    result = await run_processing(word_to_pdf, io.BytesIO(content))

    return StreamingResponse(
        result,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=converted.pdf"}
    )


@router.post("/convert/pdf-to-word")
async def convert_pdf_to_word(file: UploadFile = File(...)):
    content = await read_upload(file)
    result = await run_processing(pdf_to_word, io.BytesIO(content))

    return StreamingResponse(
        result,
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={"Content-Disposition": "attachment; filename=converted.docx"}
    )


@router.post("/convert/image-to-pdf")
async def convert_image_to_pdf(files: list[UploadFile] = File(...)):
    contents = await read_uploads(files)
    result = await run_processing(
        images_to_pdf,
        [io.BytesIO(content) for content in contents]
    )

    return StreamingResponse(
        result,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=images.pdf"}
    )


@router.post("/convert/pdf-to-image")
async def convert_pdf_to_image(
    file: UploadFile = File(...),
    fmt: str = Form("png"),
    dpi: int = Form(150)
):
    content = await read_upload(file)
    result = await run_processing(pdf_to_images, io.BytesIO(content), fmt=fmt, dpi=dpi)

    return StreamingResponse(
        result,
        media_type="application/zip",
        headers={"Content-Disposition": "attachment; filename=pdf_images.zip"}
    )


@router.post("/convert/excel-to-pdf")
async def convert_excel_to_pdf(file: UploadFile = File(...)):
    content = await read_upload(file)
    result = await run_processing(excel_to_pdf, io.BytesIO(content))

    return StreamingResponse(
        result,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=converted.pdf"}
    )


@router.post("/convert/pptx-to-pdf")
async def convert_pptx_to_pdf(file: UploadFile = File(...)):
    content = await read_upload(file)
    result = await run_processing(pptx_to_pdf, io.BytesIO(content))

    return StreamingResponse(
        result,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=converted.pdf"}
    )


@router.post("/rotate")
async def rotate(
    file: UploadFile = File(...),
    rotation: int = Form(90),
    pages: str = Form("")
):
    content = await read_upload(file)
    page_list = None
    if pages.strip():
        try:
            page_list = [int(p.strip()) - 1 for p in pages.split(",")]
        except ValueError as exc:
            raise HTTPException(status_code=400, detail="Pages must be comma-separated numbers") from exc

    result = await run_processing(rotate_pdf, io.BytesIO(content), rotation, page_list)

    return StreamingResponse(
        result,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=rotated.pdf"}
    )


@router.post("/page-numbers")
async def page_numbers(
    file: UploadFile = File(...),
    position: str = Form("bottom-center"),
    font_size: int = Form(12),
    start_number: int = Form(1),
    format_str: str = Form("{n}")
):
    content = await read_upload(file)
    result = await run_processing(
        add_page_numbers,
        io.BytesIO(content),
        position=position,
        font_size=font_size,
        start_number=start_number,
        format_str=format_str
    )

    return StreamingResponse(
        result,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=numbered.pdf"}
    )
