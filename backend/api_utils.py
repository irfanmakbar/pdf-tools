import asyncio
import logging
import os
from collections.abc import Callable
from typing import Any

import fitz
import pikepdf
from fastapi import HTTPException, UploadFile
from PIL import UnidentifiedImageError
from starlette.concurrency import run_in_threadpool

logger = logging.getLogger(__name__)

MAX_UPLOAD_BYTES = max(1, int(os.getenv("PDF_TOOLS_MAX_UPLOAD_MB", "50"))) * 1024 * 1024
MAX_UPLOAD_FILES = max(1, int(os.getenv("PDF_TOOLS_MAX_UPLOAD_FILES", "20")))
PROCESSING_CONCURRENCY = max(1, int(os.getenv("PDF_TOOLS_PROCESSING_CONCURRENCY", "2")))
processing_semaphore = asyncio.Semaphore(PROCESSING_CONCURRENCY)


async def read_upload(file: UploadFile, remaining_bytes: int = MAX_UPLOAD_BYTES) -> bytes:
    limit = min(MAX_UPLOAD_BYTES, remaining_bytes)
    content = await file.read(limit + 1)
    if not content:
        raise HTTPException(status_code=400, detail="The uploaded file is empty")
    if len(content) > limit:
        raise HTTPException(
            status_code=413,
            detail=f"Upload exceeds the {MAX_UPLOAD_BYTES // (1024 * 1024)} MB limit"
        )
    return content


async def read_uploads(files: list[UploadFile], minimum: int = 1) -> list[bytes]:
    if len(files) < minimum:
        raise HTTPException(
            status_code=400,
            detail=f"At least {minimum} file{'s are' if minimum != 1 else ' is'} required"
        )
    if len(files) > MAX_UPLOAD_FILES:
        raise HTTPException(
            status_code=400,
            detail=f"At most {MAX_UPLOAD_FILES} files can be processed at once"
        )

    contents: list[bytes] = []
    total = 0
    for file in files:
        content = await read_upload(file, MAX_UPLOAD_BYTES - total)
        contents.append(content)
        total += len(content)
    return contents


async def run_processing(function: Callable[..., Any], *args: Any, **kwargs: Any) -> Any:
    try:
        async with processing_semaphore:
            return await run_in_threadpool(function, *args, **kwargs)
    except (ValueError, fitz.FileDataError, pikepdf.PdfError, UnidentifiedImageError) as exc:
        raise HTTPException(status_code=400, detail=str(exc) or "Invalid input file") from exc
    except HTTPException:
        raise
    except Exception as exc:
        logger.exception("Document processing failed")
        raise HTTPException(status_code=500, detail="Document processing failed") from exc
