import os
import tempfile
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import merge, split, compress, convert, protect, watermark, extract

UPLOAD_DIR = os.path.join(tempfile.gettempdir(), "pdf_tools_uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

app = FastAPI(title="PDF Tools API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(merge.router, prefix="/api")
app.include_router(split.router, prefix="/api")
app.include_router(compress.router, prefix="/api")
app.include_router(convert.router, prefix="/api")
app.include_router(protect.router, prefix="/api")
app.include_router(watermark.router, prefix="/api")
app.include_router(extract.router, prefix="/api")


@app.get("/api/health")
async def health():
    return {"status": "ok"}
