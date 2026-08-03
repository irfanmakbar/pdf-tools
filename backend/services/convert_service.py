import io
import os
import shutil
import subprocess
import tempfile

import fitz


def find_libreoffice() -> str | None:
    executable = shutil.which("libreoffice") or shutil.which("soffice")
    if executable:
        return executable

    macos_executable = "/Applications/LibreOffice.app/Contents/MacOS/soffice"
    return macos_executable if os.path.exists(macos_executable) else None


def _run_libreoffice(source_path: str, output_dir: str) -> str:
    executable = find_libreoffice()
    if not executable:
        raise RuntimeError("LibreOffice is not installed")

    try:
        subprocess.run(
            [
                executable,
                "--headless",
                f"-env:UserInstallation=file://{output_dir}/libreoffice-profile",
                "--convert-to",
                "pdf",
                "--outdir",
                output_dir,
                source_path
            ],
            check=True,
            timeout=60,
            capture_output=True
        )
    except subprocess.TimeoutExpired as exc:
        raise RuntimeError("Document conversion timed out") from exc
    except subprocess.CalledProcessError as exc:
        raise RuntimeError("LibreOffice could not convert this document") from exc

    pdf_path = os.path.join(output_dir, "input.pdf")
    if not os.path.exists(pdf_path):
        raise RuntimeError("LibreOffice did not produce a PDF")
    return pdf_path


def word_to_pdf(file_stream: io.BytesIO) -> io.BytesIO:
    with tempfile.TemporaryDirectory() as tmpdir:
        docx_path = os.path.join(tmpdir, "input.docx")
        with open(docx_path, "wb") as f:
            f.write(file_stream.read())

        pdf_path = _run_libreoffice(docx_path, tmpdir)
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
        try:
            cv.convert(docx_path)
        finally:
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

        pdf_path = _run_libreoffice(xlsx_path, tmpdir)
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

        pdf_path = _run_libreoffice(pptx_path, tmpdir)
        output = io.BytesIO()
        with open(pdf_path, "rb") as f:
            output.write(f.read())
        output.seek(0)
        return output
