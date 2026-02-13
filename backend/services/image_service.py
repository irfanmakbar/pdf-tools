import io
import zipfile

import fitz
from PIL import Image


def images_to_pdf(image_streams: list[io.BytesIO]) -> io.BytesIO:
    images: list[Image.Image] = []
    for stream in image_streams:
        img = Image.open(stream)
        if img.mode == "RGBA":
            bg = Image.new("RGB", img.size, (255, 255, 255))
            bg.paste(img, mask=img.split()[3])
            images.append(bg)
        else:
            images.append(img.convert("RGB"))

    if not images:
        raise ValueError("No valid images provided")

    output = io.BytesIO()
    if len(images) == 1:
        images[0].save(output, "PDF")
    else:
        images[0].save(output, "PDF", save_all=True, append_images=images[1:])
    output.seek(0)
    return output


def pdf_to_images(
    file_stream: io.BytesIO,
    fmt: str = "png",
    dpi: int = 150
) -> io.BytesIO:
    doc = fitz.open(stream=file_stream.read(), filetype="pdf")
    zoom = dpi / 72
    matrix = fitz.Matrix(zoom, zoom)

    zip_buffer = io.BytesIO()
    with zipfile.ZipFile(zip_buffer, "w", zipfile.ZIP_DEFLATED) as zf:
        for i, page in enumerate(doc):
            pix = page.get_pixmap(matrix=matrix)
            img_bytes = pix.tobytes(fmt)
            zf.writestr(f"page_{i + 1}.{fmt}", img_bytes)

    doc.close()
    zip_buffer.seek(0)
    return zip_buffer
