import io
import os
import subprocess
import tempfile

import fitz


def word_to_pdf(file_stream: io.BytesIO) -> io.BytesIO:
    with tempfile.TemporaryDirectory() as tmpdir:
        docx_path = os.path.join(tmpdir, "input.docx")
        with open(docx_path, "wb") as f:
            f.write(file_stream.read())

        subprocess.run(
            ["libreoffice", "--headless", "--convert-to", "pdf", "--outdir", tmpdir, docx_path],
            check=True,
            timeout=60,
            capture_output=True
        )

        pdf_path = os.path.join(tmpdir, "input.pdf")
        output = io.BytesIO()
        with open(pdf_path, "rb") as f:
            output.write(f.read())
        output.seek(0)
        return output


def pdf_to_word(file_stream: io.BytesIO) -> io.BytesIO:
    from pdf2docx import Converter

    with tempfile.TemporaryDirectory() as tmpdir:
        pdf_path = os.path.join(tmpdir, "input.pdf")
        docx_path = os.path.join(tmpdir, "output.docx")

        with open(pdf_path, "wb") as f:
            f.write(file_stream.read())

        cv = Converter(pdf_path)
        cv.convert(docx_path)
        cv.close()

        output = io.BytesIO()
        with open(docx_path, "rb") as f:
            output.write(f.read())
        output.seek(0)
        return output


def excel_to_pdf(file_stream: io.BytesIO) -> io.BytesIO:
    with tempfile.TemporaryDirectory() as tmpdir:
        xlsx_path = os.path.join(tmpdir, "input.xlsx")
        with open(xlsx_path, "wb") as f:
            f.write(file_stream.read())

        subprocess.run(
            ["libreoffice", "--headless", "--convert-to", "pdf", "--outdir", tmpdir, xlsx_path],
            check=True,
            timeout=60,
            capture_output=True
        )

        pdf_path = os.path.join(tmpdir, "input.pdf")
        output = io.BytesIO()
        with open(pdf_path, "rb") as f:
            output.write(f.read())
        output.seek(0)
        return output


def pptx_to_pdf(file_stream: io.BytesIO) -> io.BytesIO:
    with tempfile.TemporaryDirectory() as tmpdir:
        pptx_path = os.path.join(tmpdir, "input.pptx")
        with open(pptx_path, "wb") as f:
            f.write(file_stream.read())

        subprocess.run(
            ["libreoffice", "--headless", "--convert-to", "pdf", "--outdir", tmpdir, pptx_path],
            check=True,
            timeout=60,
            capture_output=True
        )

        pdf_path = os.path.join(tmpdir, "input.pdf")
        output = io.BytesIO()
        with open(pdf_path, "rb") as f:
            output.write(f.read())
        output.seek(0)
        return output
