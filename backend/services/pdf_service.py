import io
import os
import tempfile
import zipfile
from typing import Optional

import fitz
import pikepdf


def merge_pdfs(file_streams: list[io.BytesIO]) -> io.BytesIO:
    result = fitz.open()
    for stream in file_streams:
        doc = fitz.open(stream=stream.read(), filetype="pdf")
        result.insert_pdf(doc)
        doc.close()
    output = io.BytesIO()
    result.save(output)
    result.close()
    output.seek(0)
    return output


def split_pdf(file_stream: io.BytesIO, ranges: list[str]) -> io.BytesIO:
    doc = fitz.open(stream=file_stream.read(), filetype="pdf")
    zip_buffer = io.BytesIO()

    with zipfile.ZipFile(zip_buffer, "w", zipfile.ZIP_DEFLATED) as zf:
        for i, page_range in enumerate(ranges):
            parts = page_range.strip().split("-")
            start = int(parts[0]) - 1
            end = int(parts[1]) - 1 if len(parts) > 1 else start

            new_doc = fitz.open()
            new_doc.insert_pdf(doc, from_page=start, to_page=end)

            pdf_bytes = new_doc.tobytes()
            new_doc.close()
            zf.writestr(f"split_{i + 1}.pdf", pdf_bytes)

    doc.close()
    zip_buffer.seek(0)
    return zip_buffer


def compress_pdf(file_stream: io.BytesIO, quality: str = "medium") -> io.BytesIO:
    quality_map = {
        "low": 50,
        "medium": 75,
        "high": 90
    }
    image_quality = quality_map.get(quality, 75)

    doc = fitz.open(stream=file_stream.read(), filetype="pdf")

    for page in doc:
        images = page.get_images(full=True)
        for img_info in images:
            xref = img_info[0]
            try:
                base_image = doc.extract_image(xref)
                if base_image:
                    from PIL import Image
                    img = Image.open(io.BytesIO(base_image["image"]))
                    if img.mode in ("RGBA", "P"):
                        img = img.convert("RGB")
                    buf = io.BytesIO()
                    img.save(buf, format="JPEG", quality=image_quality, optimize=True)
                    buf.seek(0)
                    doc._deleteObject(xref)
            except Exception:
                continue

    output = io.BytesIO()
    doc.save(output, garbage=4, deflate=True, deflate_images=True, deflate_fonts=True)
    doc.close()
    output.seek(0)
    return output


def rotate_pdf(file_stream: io.BytesIO, rotation: int, pages: Optional[list[int]] = None) -> io.BytesIO:
    doc = fitz.open(stream=file_stream.read(), filetype="pdf")

    target_pages = pages if pages else list(range(len(doc)))
    for page_num in target_pages:
        if 0 <= page_num < len(doc):
            page = doc[page_num]
            page.set_rotation((page.rotation + rotation) % 360)

    output = io.BytesIO()
    doc.save(output)
    doc.close()
    output.seek(0)
    return output


def add_watermark(
    file_stream: io.BytesIO,
    text: str,
    font_size: int = 48,
    opacity: float = 0.3,
    rotation: int = -45,
    color: tuple = (0.5, 0.5, 0.5)
) -> io.BytesIO:
    doc = fitz.open(stream=file_stream.read(), filetype="pdf")

    for page in doc:
        rect = page.rect
        center = fitz.Point(rect.width / 2, rect.height / 2)

        tw = fitz.TextWriter(page.rect)
        font = fitz.Font("helv")
        text_width = font.text_length(text, fontsize=font_size)

        insert_point = fitz.Point(
            center.x - text_width / 2,
            center.y + font_size / 2
        )
        tw.append(insert_point, text, font=font, fontsize=font_size)
        tw.write_text(page, opacity=opacity, color=color, morph=(center, fitz.Matrix(rotation)))

    output = io.BytesIO()
    doc.save(output)
    doc.close()
    output.seek(0)
    return output


def protect_pdf(file_stream: io.BytesIO, password: str) -> io.BytesIO:
    pdf = pikepdf.open(file_stream)
    output = io.BytesIO()
    pdf.save(
        output,
        encryption=pikepdf.Encryption(
            owner=password,
            user=password,
            R=6
        )
    )
    pdf.close()
    output.seek(0)
    return output


def unlock_pdf(file_stream: io.BytesIO, password: str) -> io.BytesIO:
    pdf = pikepdf.open(file_stream, password=password)
    output = io.BytesIO()
    pdf.save(output)
    pdf.close()
    output.seek(0)
    return output


def extract_text(file_stream: io.BytesIO) -> list[dict]:
    doc = fitz.open(stream=file_stream.read(), filetype="pdf")
    pages = []
    for i, page in enumerate(doc):
        text = page.get_text()
        pages.append({"page": i + 1, "text": text})
    doc.close()
    return pages


def add_page_numbers(
    file_stream: io.BytesIO,
    position: str = "bottom-center",
    font_size: int = 12,
    start_number: int = 1,
    format_str: str = "{n}"
) -> io.BytesIO:
    doc = fitz.open(stream=file_stream.read(), filetype="pdf")

    for i, page in enumerate(doc):
        rect = page.rect
        number_text = format_str.replace("{n}", str(i + start_number)).replace("{total}", str(len(doc)))

        positions = {
            "bottom-center": fitz.Point(rect.width / 2, rect.height - 30),
            "bottom-left": fitz.Point(40, rect.height - 30),
            "bottom-right": fitz.Point(rect.width - 40, rect.height - 30),
            "top-center": fitz.Point(rect.width / 2, 30),
            "top-left": fitz.Point(40, 30),
            "top-right": fitz.Point(rect.width - 40, 30)
        }

        point = positions.get(position, positions["bottom-center"])
        page.insert_text(
            point,
            number_text,
            fontsize=font_size,
            fontname="helv",
            color=(0, 0, 0)
        )

    output = io.BytesIO()
    doc.save(output)
    doc.close()
    output.seek(0)
    return output
