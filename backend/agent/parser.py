import pdfplumber
from fastapi import UploadFile
import io


async def parse_resume_pdf(file: UploadFile) -> str:
    contents = await file.read()
    text_parts = []

    with pdfplumber.open(io.BytesIO(contents)) as pdf:
        for page in pdf.pages:
            text = page.extract_text()
            if text:
                text_parts.append(text.strip())

    if not text_parts:
        raise ValueError("Could not extract text from the uploaded PDF.")

    return "\n\n".join(text_parts)
