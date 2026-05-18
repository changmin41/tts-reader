import base64
import os
import re
from io import BytesIO
from pathlib import Path


class OcrError(RuntimeError):
    pass


def read_text_from_image_data_url(data_url: str) -> str:
    image_bytes = _decode_data_url(data_url)

    try:
        from PIL import Image
        import pytesseract
    except ImportError as exc:
        raise OcrError(
            "OCR Python 패키지가 없습니다. backend requirements를 설치하세요."
        ) from exc

    try:
        tesseract_cmd = _find_tesseract_command()
        if tesseract_cmd:
            pytesseract.pytesseract.tesseract_cmd = tesseract_cmd
        _configure_tessdata_prefix()
        image = Image.open(BytesIO(image_bytes))
        text = pytesseract.image_to_string(
            image,
            lang="kor+eng",
        )
    except Exception as exc:
        raise OcrError(
            f"OCR 실행에 실패했습니다. Tesseract 설치와 한국어 언어 데이터를 확인하세요. ({exc})"
        ) from exc

    return text.strip()


def _find_tesseract_command() -> str | None:
    configured = os.getenv("TESSERACT_CMD")
    if configured:
        return configured

    candidates = [
        Path("C:/Program Files/Tesseract-OCR/tesseract.exe"),
        Path("C:/Program Files (x86)/Tesseract-OCR/tesseract.exe"),
    ]

    for candidate in candidates:
        if candidate.exists():
            return str(candidate)

    return None


def _configure_tessdata_prefix() -> None:
    tessdata_dir = Path(__file__).resolve().parents[1] / "tessdata"
    if tessdata_dir.exists():
        os.environ["TESSDATA_PREFIX"] = str(tessdata_dir)


def _decode_data_url(data_url: str) -> bytes:
    match = re.match(r"^data:image/[a-zA-Z0-9.+-]+;base64,(?P<body>.+)$", data_url)
    if not match:
        raise OcrError("Image data must be a base64 data URL.")

    try:
        return base64.b64decode(match.group("body"), validate=True)
    except Exception as exc:
        raise OcrError("Image data is not valid base64.") from exc
