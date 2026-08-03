import io
import zipfile

import fitz
from PIL import Image


def images_to_pdf(image_streams: list[io.BytesIO]) -> io.BytesIO:
    images: list[Image.Image] = []
    for stream in image_streams:
        with Image.open(stream) as img:
            if img.mode in ("RGBA", "LA") or "transparency" in img.info:
                rgba = img.convert("RGBA")
                try:
                    bg = Image.new("RGB", rgba.size, (255, 255, 255))
                    bg.paste(rgba, mask=rgba.getchannel("A"))
                    images.append(bg)
                finally:
                    rgba.close()
            else:
                images.append(img.convert("RGB"))

    if not images:
        raise ValueError("No valid images provided")

    output = io.BytesIO()
    try:
        if len(images) == 1:
            images[0].save(output, "PDF")
        else:
            images[0].save(output, "PDF", save_all=True, append_images=images[1:])
    finally:
        for image in images:
            image.close()
    output.seek(0)
    return output


def pdf_to_images(
    file_stream: io.BytesIO,
    fmt: str = "png",
    dpi: int = 150
) -> io.BytesIO:
    if fmt not in ("png", "jpeg"):
        raise ValueError("Image format must be png or jpeg")
    if not 72 <= dpi <= 300:
        raise ValueError("DPI must be between 72 and 300")

    doc = fitz.open(stream=file_stream.read(), filetype="pdf")
    zoom = dpi / 72
    matrix = fitz.Matrix(zoom, zoom)

    zip_buffer = io.BytesIO()
    try:
        with zipfile.ZipFile(zip_buffer, "w", zipfile.ZIP_DEFLATED) as zf:
            for i, page in enumerate(doc):
                pix = page.get_pixmap(matrix=matrix)
                img_bytes = pix.tobytes(fmt)
                zf.writestr(f"page_{i + 1}.{fmt}", img_bytes)
    finally:
        doc.close()
    zip_buffer.seek(0)
    return zip_buffer
