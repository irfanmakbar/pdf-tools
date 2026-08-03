import io
import zipfile
import unittest

import fitz
import pikepdf
from fastapi.testclient import TestClient
from docx import Document
from openpyxl import Workbook
from PIL import Image
from pptx import Presentation

from main import app
from services.convert_service import find_libreoffice, pdf_to_word
from services.image_service import images_to_pdf, pdf_to_images
from services.pdf_service import (
    add_page_numbers,
    add_watermark,
    compress_pdf,
    extract_text,
    merge_pdfs,
    protect_pdf,
    rotate_pdf,
    split_pdf,
    unlock_pdf,
)


def make_pdf(with_image: bool = False) -> bytes:
    doc = fitz.open()
    page = doc.new_page(width=612, height=792)
    page.insert_text((72, 72), "Private PDF test", fontsize=18)

    if with_image:
        image = Image.effect_noise((800, 600), 100).convert("RGB")
        image_buffer = io.BytesIO()
        image.save(image_buffer, format="PNG")
        page.insert_image(fitz.Rect(72, 120, 540, 471), stream=image_buffer.getvalue())

    result = doc.tobytes()
    doc.close()
    return result


def make_docx() -> bytes:
    document = Document()
    document.add_heading("Private Word test", level=1)
    document.add_paragraph("Local document conversion")
    result = io.BytesIO()
    document.save(result)
    return result.getvalue()


def make_xlsx() -> bytes:
    workbook = Workbook()
    sheet = workbook.active
    sheet.title = "Private test"
    sheet.append(["Private Excel test", "Value"])
    sheet.append(["Local document conversion", 42])
    sheet.column_dimensions["A"].width = 32
    sheet.column_dimensions["B"].width = 12
    result = io.BytesIO()
    workbook.save(result)
    workbook.close()
    return result.getvalue()


def make_pptx() -> bytes:
    presentation = Presentation()
    slide = presentation.slides.add_slide(presentation.slide_layouts[1])
    slide.shapes.title.text = "Private PowerPoint test"
    slide.placeholders[1].text = "Local document conversion"
    result = io.BytesIO()
    presentation.save(result)
    return result.getvalue()


class PdfServiceTests(unittest.TestCase):
    def test_merge_split_and_rotate(self):
        source = make_pdf()
        merged = merge_pdfs([io.BytesIO(source), io.BytesIO(source)]).getvalue()
        merged_doc = fitz.open(stream=merged, filetype="pdf")
        self.assertEqual(len(merged_doc), 2)
        merged_doc.close()

        split = split_pdf(io.BytesIO(merged), ["1", "2"]).getvalue()
        with zipfile.ZipFile(io.BytesIO(split)) as archive:
            self.assertEqual(archive.namelist(), ["split_1.pdf", "split_2.pdf"])

        rotated = rotate_pdf(io.BytesIO(source), 90).getvalue()
        rotated_doc = fitz.open(stream=rotated, filetype="pdf")
        self.assertEqual(rotated_doc[0].rotation, 90)
        rotated_doc.close()

    def test_invalid_page_range_and_rotation_are_rejected(self):
        source = make_pdf()
        with self.assertRaisesRegex(ValueError, "outside"):
            split_pdf(io.BytesIO(source), ["999"])
        with self.assertRaisesRegex(ValueError, "Rotation"):
            rotate_pdf(io.BytesIO(source), 13)

    def test_compression_preserves_rendered_content(self):
        source = make_pdf(with_image=True)
        compressed = compress_pdf(io.BytesIO(source), "low").getvalue()

        result = fitz.open(stream=compressed, filetype="pdf")
        self.assertEqual(len(result), 1)
        self.assertEqual(len(result[0].get_images(full=True)), 1)
        self.assertIn("Private PDF test", result[0].get_text())
        self.assertTrue(any(value < 250 for value in result[0].get_pixmap().samples))
        self.assertLess(len(compressed), len(source))
        result.close()

    def test_watermark_and_page_numbers_render_as_text(self):
        source = make_pdf()
        watermarked = add_watermark(io.BytesIO(source), "PRIVATE").getvalue()
        numbered = add_page_numbers(
            io.BytesIO(source),
            format_str="Page {n} of {total}"
        ).getvalue()

        self.assertIn("PRIVATE", extract_text(io.BytesIO(watermarked))[0]["text"])
        self.assertIn("Page 1 of 1", extract_text(io.BytesIO(numbered))[0]["text"])

    def test_protect_and_unlock(self):
        source = make_pdf()
        protected = protect_pdf(io.BytesIO(source), "family-secret").getvalue()
        with pikepdf.open(io.BytesIO(protected), password="family-secret") as protected_pdf:
            self.assertTrue(protected_pdf.is_encrypted)

        unlocked = unlock_pdf(io.BytesIO(protected), "family-secret").getvalue()
        with pikepdf.open(io.BytesIO(unlocked)) as unlocked_pdf:
            self.assertFalse(unlocked_pdf.is_encrypted)

    def test_image_conversion_round_trip(self):
        image = Image.new("RGB", (200, 100), "navy")
        image_buffer = io.BytesIO()
        image.save(image_buffer, format="PNG")

        pdf = images_to_pdf([io.BytesIO(image_buffer.getvalue())]).getvalue()
        rendered = pdf_to_images(io.BytesIO(pdf), fmt="png", dpi=72).getvalue()
        with zipfile.ZipFile(io.BytesIO(rendered)) as archive:
            self.assertEqual(archive.namelist(), ["page_1.png"])
            self.assertGreater(len(archive.read("page_1.png")), 100)

    def test_pdf_to_word_produces_valid_docx(self):
        docx = pdf_to_word(io.BytesIO(make_pdf())).getvalue()
        with zipfile.ZipFile(io.BytesIO(docx)) as archive:
            self.assertIn("word/document.xml", archive.namelist())


class ApiContractTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app, raise_server_exceptions=False)
        cls.pdf = make_pdf()

    def test_health(self):
        response = self.client.get("/api/health")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "ok"})

    def test_cors_allows_only_local_frontend(self):
        headers = {
            "Origin": "http://localhost:3000",
            "Access-Control-Request-Method": "POST"
        }
        response = self.client.options("/api/merge", headers=headers)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.headers["access-control-allow-origin"], headers["Origin"])

        headers["Origin"] = "https://example.com"
        response = self.client.options("/api/merge", headers=headers)
        self.assertEqual(response.status_code, 400)
        self.assertNotIn("access-control-allow-origin", response.headers)

    def test_merge_requires_two_files_with_400_status(self):
        response = self.client.post(
            "/api/merge",
            files=[("files", ("one.pdf", self.pdf, "application/pdf"))]
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("At least 2 files", response.json()["detail"])

    def test_merge_feature(self):
        response = self.client.post(
            "/api/merge",
            files=[
                ("files", ("one.pdf", self.pdf, "application/pdf")),
                ("files", ("two.pdf", self.pdf, "application/pdf"))
            ]
        )
        self.assertEqual(response.status_code, 200)
        with fitz.open(stream=response.content, filetype="pdf") as document:
            self.assertEqual(len(document), 2)

    def test_split_feature(self):
        merged = merge_pdfs([io.BytesIO(self.pdf), io.BytesIO(self.pdf)]).getvalue()
        response = self.client.post(
            "/api/split",
            files={"file": ("source.pdf", merged, "application/pdf")},
            data={"ranges": "1,2"}
        )
        self.assertEqual(response.status_code, 200)
        with zipfile.ZipFile(io.BytesIO(response.content)) as archive:
            self.assertEqual(archive.namelist(), ["split_1.pdf", "split_2.pdf"])
            for name in archive.namelist():
                with fitz.open(stream=archive.read(name), filetype="pdf") as document:
                    self.assertEqual(len(document), 1)

    def test_compress_feature(self):
        source = make_pdf(with_image=True)
        response = self.client.post(
            "/api/compress",
            files={"file": ("source.pdf", source, "application/pdf")},
            data={"quality": "low"}
        )
        self.assertEqual(response.status_code, 200)
        self.assertLess(len(response.content), len(source))
        with fitz.open(stream=response.content, filetype="pdf") as document:
            self.assertIn("Private PDF test", document[0].get_text())
            self.assertEqual(len(document[0].get_images(full=True)), 1)
            self.assertTrue(any(value < 250 for value in document[0].get_pixmap().samples))

    def test_rotate_feature(self):
        response = self.client.post(
            "/api/rotate",
            files={"file": ("source.pdf", self.pdf, "application/pdf")},
            data={"rotation": "90", "pages": "1"}
        )
        self.assertEqual(response.status_code, 200)
        with fitz.open(stream=response.content, filetype="pdf") as document:
            self.assertEqual(document[0].rotation, 90)

    def test_invalid_split_range_returns_400(self):
        response = self.client.post(
            "/api/split",
            files={"file": ("source.pdf", self.pdf, "application/pdf")},
            data={"ranges": "999"}
        )
        self.assertEqual(response.status_code, 400)

    def test_invalid_image_format_returns_400(self):
        response = self.client.post(
            "/api/convert/pdf-to-image",
            files={"file": ("source.pdf", self.pdf, "application/pdf")},
            data={"fmt": "gif", "dpi": "150"}
        )
        self.assertEqual(response.status_code, 400)

    def test_one_image_uses_plural_upload_contract(self):
        image = Image.new("RGB", (20, 20), "white")
        buffer = io.BytesIO()
        image.save(buffer, format="PNG")
        response = self.client.post(
            "/api/convert/image-to-pdf",
            files=[("files", ("image.png", buffer.getvalue(), "image/png"))]
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.headers["content-type"], "application/pdf")
        with fitz.open(stream=response.content, filetype="pdf") as document:
            self.assertEqual(len(document), 1)

    def test_pdf_to_image_feature(self):
        response = self.client.post(
            "/api/convert/pdf-to-image",
            files={"file": ("source.pdf", self.pdf, "application/pdf")},
            data={"fmt": "png", "dpi": "72"}
        )
        self.assertEqual(response.status_code, 200)
        with zipfile.ZipFile(io.BytesIO(response.content)) as archive:
            self.assertEqual(archive.namelist(), ["page_1.png"])
            with Image.open(io.BytesIO(archive.read("page_1.png"))) as image:
                self.assertEqual(image.format, "PNG")
                self.assertGreater(image.width, 500)

    def test_pdf_to_word_feature(self):
        response = self.client.post(
            "/api/convert/pdf-to-word",
            files={"file": ("source.pdf", self.pdf, "application/pdf")}
        )
        self.assertEqual(response.status_code, 200)
        with zipfile.ZipFile(io.BytesIO(response.content)) as archive:
            self.assertIn("word/document.xml", archive.namelist())

    @unittest.skipUnless(find_libreoffice(), "LibreOffice is required")
    def test_word_to_pdf_feature(self):
        response = self.client.post(
            "/api/convert/word-to-pdf",
            files={"file": ("source.docx", make_docx(), "application/vnd.openxmlformats-officedocument.wordprocessingml.document")}
        )
        self.assertEqual(response.status_code, 200)
        with fitz.open(stream=response.content, filetype="pdf") as document:
            self.assertIn("Private Word test", "".join(page.get_text() for page in document))

    @unittest.skipUnless(find_libreoffice(), "LibreOffice is required")
    def test_excel_to_pdf_feature(self):
        response = self.client.post(
            "/api/convert/excel-to-pdf",
            files={"file": ("source.xlsx", make_xlsx(), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")}
        )
        self.assertEqual(response.status_code, 200)
        with fitz.open(stream=response.content, filetype="pdf") as document:
            self.assertIn("Private Excel test", "".join(page.get_text() for page in document))

    @unittest.skipUnless(find_libreoffice(), "LibreOffice is required")
    def test_pptx_to_pdf_feature(self):
        response = self.client.post(
            "/api/convert/pptx-to-pdf",
            files={"file": ("source.pptx", make_pptx(), "application/vnd.openxmlformats-officedocument.presentationml.presentation")}
        )
        self.assertEqual(response.status_code, 200)
        with fitz.open(stream=response.content, filetype="pdf") as document:
            self.assertIn("Private PowerPoint test", "".join(page.get_text() for page in document))

    def test_watermark_feature(self):
        response = self.client.post(
            "/api/watermark",
            files={"file": ("source.pdf", self.pdf, "application/pdf")},
            data={"text": "FAMILY PRIVATE", "font_size": "36", "opacity": "0.4"}
        )
        self.assertEqual(response.status_code, 200)
        with fitz.open(stream=response.content, filetype="pdf") as document:
            self.assertIn("FAMILY PRIVATE", document[0].get_text())
            watermark_rect = document[0].search_for("FAMILY PRIVATE", quads=True)[0].rect
            watermark_center = (watermark_rect.tl + watermark_rect.br) / 2
            page_center = (document[0].rect.tl + document[0].rect.br) / 2
            self.assertAlmostEqual(watermark_center.x, page_center.x, delta=1)
            self.assertAlmostEqual(watermark_center.y, page_center.y, delta=1)

    def test_protect_feature(self):
        response = self.client.post(
            "/api/protect",
            files={"file": ("source.pdf", self.pdf, "application/pdf")},
            data={"password": "family-secret"}
        )
        self.assertEqual(response.status_code, 200)
        with pikepdf.open(io.BytesIO(response.content), password="family-secret") as document:
            self.assertTrue(document.is_encrypted)

    def test_unlock_feature(self):
        protected = protect_pdf(io.BytesIO(self.pdf), "family-secret").getvalue()
        response = self.client.post(
            "/api/unlock",
            files={"file": ("source.pdf", protected, "application/pdf")},
            data={"password": "family-secret"}
        )
        self.assertEqual(response.status_code, 200)
        with pikepdf.open(io.BytesIO(response.content)) as document:
            self.assertFalse(document.is_encrypted)

    def test_extract_text_feature(self):
        response = self.client.post(
            "/api/extract-text",
            files={"file": ("source.pdf", self.pdf, "application/pdf")}
        )
        self.assertEqual(response.status_code, 200)
        self.assertIn("Private PDF test", response.json()["pages"][0]["text"])

    def test_page_numbers_feature(self):
        response = self.client.post(
            "/api/page-numbers",
            files={"file": ("source.pdf", self.pdf, "application/pdf")},
            data={"position": "bottom-center", "font_size": "12", "start_number": "3", "format_str": "Page {n} of {total}"}
        )
        self.assertEqual(response.status_code, 200)
        with fitz.open(stream=response.content, filetype="pdf") as document:
            self.assertIn("Page 3 of 1", document[0].get_text())


if __name__ == "__main__":
    unittest.main()
