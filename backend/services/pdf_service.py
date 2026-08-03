import io
import zipfile
from typing import Optional

import fitz
import pikepdf


def merge_pdfs(file_streams: list[io.BytesIO]) -> io.BytesIO:
    result = fitz.open()
    output = io.BytesIO()
    try:
        for stream in file_streams:
            doc = fitz.open(stream=stream.read(), filetype="pdf")
            try:
                result.insert_pdf(doc)
            finally:
                doc.close()
        result.save(output)
    finally:
        result.close()
    output.seek(0)
    return output


def split_pdf(file_stream: io.BytesIO, ranges: list[str]) -> io.BytesIO:
    doc = fitz.open(stream=file_stream.read(), filetype="pdf")
    zip_buffer = io.BytesIO()

    try:
        with zipfile.ZipFile(zip_buffer, "w", zipfile.ZIP_DEFLATED) as zf:
            for i, page_range in enumerate(ranges):
                parts = page_range.strip().split("-")
                if not page_range.strip() or len(parts) > 2:
                    raise ValueError(f"Invalid page range: {page_range}")

                try:
                    start = int(parts[0]) - 1
                    end = int(parts[1]) - 1 if len(parts) > 1 else start
                except ValueError as exc:
                    raise ValueError(f"Invalid page range: {page_range}") from exc

                if start < 0 or end < start or end >= len(doc):
                    raise ValueError(
                        f"Page range {page_range} is outside this {len(doc)}-page document"
                    )

                new_doc = fitz.open()
                try:
                    new_doc.insert_pdf(doc, from_page=start, to_page=end)
                    pdf_bytes = new_doc.tobytes()
                finally:
                    new_doc.close()
                zf.writestr(f"split_{i + 1}.pdf", pdf_bytes)
    finally:
        doc.close()
    zip_buffer.seek(0)
    return zip_buffer


def compress_pdf(file_stream: io.BytesIO, quality: str = "medium") -> io.BytesIO:
    settings = {
        "low": {"quality": 45, "dpi_threshold": 151, "dpi_target": 96},
        "medium": {"quality": 70, "dpi_threshold": 221, "dpi_target": 150},
        "high": {"quality": 85, "dpi_threshold": 301, "dpi_target": 220}
    }
    if quality not in settings:
        raise ValueError("Quality must be low, medium, or high")

    doc = fitz.open(stream=file_stream.read(), filetype="pdf")
    output = io.BytesIO()
    try:
        doc.rewrite_images(**settings[quality])
        doc.save(
            output,
            garbage=4,
            deflate=True,
            deflate_images=True,
            deflate_fonts=True,
            use_objstms=1,
            raise_on_repair=True
        )
    finally:
        doc.close()
    output.seek(0)
    return output


def rotate_pdf(file_stream: io.BytesIO, rotation: int, pages: Optional[list[int]] = None) -> io.BytesIO:
    if rotation not in (90, 180, 270):
        raise ValueError("Rotation must be 90, 180, or 270 degrees")

    doc = fitz.open(stream=file_stream.read(), filetype="pdf")
    output = io.BytesIO()
    try:
        target_pages = pages if pages else list(range(len(doc)))
        if any(page_num < 0 or page_num >= len(doc) for page_num in target_pages):
            raise ValueError(f"Page numbers must be between 1 and {len(doc)}")
        for page_num in target_pages:
            page = doc[page_num]
            page.set_rotation((page.rotation + rotation) % 360)
        doc.save(output)
    finally:
        doc.close()
    output.seek(0)
    return output


def add_watermark(
    file_stream: io.BytesIO,
    text: str,
    font_size: int = 48,
    opacity: float = 0.3,
    rotation: int = -45,
    color: tuple = (0, 0, 0)
) -> io.BytesIO:
    if not text.strip():
        raise ValueError("Watermark text is required")
    if len(text) > 200:
        raise ValueError("Watermark text must be 200 characters or fewer")
    if not 1 <= font_size <= 200:
        raise ValueError("Font size must be between 1 and 200")
    if not 0 < opacity <= 1:
        raise ValueError("Opacity must be greater than 0 and at most 1")
    if not -360 <= rotation <= 360:
        raise ValueError("Rotation must be between -360 and 360 degrees")

    output = io.BytesIO()
    doc = fitz.open(stream=file_stream.read(), filetype="pdf")
    try:
        placements: dict[tuple[float, float], fitz.Point] = {}
        for page in doc:
            rect = page.rect
            center = fitz.Point(rect.width / 2, rect.height / 2)
            size = (rect.width, rect.height)
            if size not in placements:
                probe = fitz.open()
                try:
                    probe_page = probe.new_page(width=rect.width, height=rect.height)
                    matrix = fitz.Matrix(rotation)
                    probe_page.insert_text(
                        center,
                        text,
                        fontname="helv",
                        fontsize=font_size,
                        morph=(center, matrix)
                    )
                    matches = probe_page.search_for(text, quads=True)
                    if not matches:
                        raise ValueError("Watermark text could not be rendered")
                    text_rect = matches[0].rect
                    text_center = (text_rect.tl + text_rect.br) / 2
                    placements[size] = center + (center - text_center)
                finally:
                    probe.close()

            point = placements[size]
            page.insert_text(
                point,
                text,
                fontname="helv",
                fontsize=font_size,
                color=color,
                fill_opacity=opacity,
                morph=(point, fitz.Matrix(rotation))
            )

        doc.save(output)
    finally:
        doc.close()
    output.seek(0)
    return output


def protect_pdf(file_stream: io.BytesIO, password: str) -> io.BytesIO:
    if not password:
        raise ValueError("Password is required")
    if len(password) > 100:
        raise ValueError("Password must be 100 characters or fewer")

    output = io.BytesIO()
    with pikepdf.open(file_stream) as pdf:
        pdf.save(
            output,
            encryption=pikepdf.Encryption(
                owner=password,
                user=password,
                R=6
            )
        )
    output.seek(0)
    return output


def unlock_pdf(file_stream: io.BytesIO, password: str) -> io.BytesIO:
    if not password:
        raise ValueError("Password is required")
    if len(password) > 100:
        raise ValueError("Password must be 100 characters or fewer")

    output = io.BytesIO()
    with pikepdf.open(file_stream, password=password) as pdf:
        pdf.save(output)
    output.seek(0)
    return output


def extract_text(file_stream: io.BytesIO) -> list[dict]:
    doc = fitz.open(stream=file_stream.read(), filetype="pdf")
    pages = []
    try:
        for i, page in enumerate(doc):
            text = page.get_text()
            pages.append({"page": i + 1, "text": text})
    finally:
        doc.close()
    return pages


def add_page_numbers(
    file_stream: io.BytesIO,
    position: str = "bottom-center",
    font_size: int = 12,
    start_number: int = 1,
    format_str: str = "{n}"
) -> io.BytesIO:
    valid_positions = {
        "bottom-center", "bottom-left", "bottom-right",
        "top-center", "top-left", "top-right"
    }
    if position not in valid_positions:
        raise ValueError("Invalid page-number position")
    if not 1 <= font_size <= 200:
        raise ValueError("Font size must be between 1 and 200")
    if start_number < 1:
        raise ValueError("Start number must be at least 1")
    if len(format_str) > 100:
        raise ValueError("Page-number format must be 100 characters or fewer")

    output = io.BytesIO()
    doc = fitz.open(stream=file_stream.read(), filetype="pdf")
    try:
        for i, page in enumerate(doc):
            rect = page.rect
            number_text = format_str.replace("{n}", str(i + start_number)).replace("{total}", str(len(doc)))

            top = fitz.Rect(36, 18, rect.width - 36, 18 + font_size * 1.5)
            bottom = fitz.Rect(
                36,
                rect.height - 18 - font_size * 1.5,
                rect.width - 36,
                rect.height - 18
            )
            positions = {
                "bottom-center": (bottom, fitz.TEXT_ALIGN_CENTER),
                "bottom-left": (bottom, fitz.TEXT_ALIGN_LEFT),
                "bottom-right": (bottom, fitz.TEXT_ALIGN_RIGHT),
                "top-center": (top, fitz.TEXT_ALIGN_CENTER),
                "top-left": (top, fitz.TEXT_ALIGN_LEFT),
                "top-right": (top, fitz.TEXT_ALIGN_RIGHT)
            }

            box, alignment = positions[position]
            page.insert_textbox(
                box,
                number_text,
                fontsize=font_size,
                fontname="helv",
                color=(0, 0, 0),
                align=alignment
            )

        doc.save(output)
    finally:
        doc.close()
    output.seek(0)
    return output
