
from io import BytesIO

import pymupdf
from docx import Document
from docx.table import Table
from docx.text.paragraph import Paragraph
from docx.oxml.table import CT_Tbl
from docx.oxml.text.paragraph import CT_P


def extract_text_from_pdf(file_content: bytes) -> str:
    """
    Extract text from a PDF resume.

    Uses reading-order sorting to improve text sequence
    in documents with different layouts.
    """

    text_parts = []

    with pymupdf.open(stream=file_content, filetype="pdf") as pdf:
        for page in pdf:
            page_text = page.get_text("text", sort=True)

            if page_text.strip():
                text_parts.append(page_text.strip())

    return "\n".join(text_parts).strip()


def iter_docx_blocks(document):
    """
    Iterate through DOCX paragraphs and tables
    in their original document order.
    """

    body = document.element.body

    for child in body.iterchildren():

        if isinstance(child, CT_P):
            yield Paragraph(child, document)

        elif isinstance(child, CT_Tbl):
            yield Table(child, document)


def extract_text_from_docx(file_content: bytes) -> str:
    """
    Extract text from DOCX paragraphs and tables.

    Table cells are preserved as readable text.
    """

    document = Document(BytesIO(file_content))
    text_parts = []

    for block in iter_docx_blocks(document):

        if isinstance(block, Paragraph):

            text = block.text.strip()

            if text:
                text_parts.append(text)

        elif isinstance(block, Table):

            for row in block.rows:

                cell_texts = []

                for cell in row.cells:
                    cell_text = cell.text.strip()

                    if cell_text:
                        cell_texts.append(cell_text)

                if cell_texts:
                    text_parts.append(" | ".join(cell_texts))

    return "\n".join(text_parts).strip()


def extract_resume_text(filename: str, file_content: bytes) -> str:
    """
    Choose the appropriate parser based on file extension.
    """

    extension = filename.lower().rsplit(".", 1)[-1]

    if extension == "pdf":
        return extract_text_from_pdf(file_content)

    if extension == "docx":
        return extract_text_from_docx(file_content)

    raise ValueError("Unsupported file format. Upload PDF or DOCX.")
