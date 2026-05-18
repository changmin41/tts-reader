from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app.ocr import OcrError, read_text_from_image_data_url
from app.preprocessor import preprocess_text


class PreprocessRequest(BaseModel):
    rawText: str


class PreprocessResponse(BaseModel):
    segments: list[dict]


class OcrImageRequest(BaseModel):
    imageDataUrl: str


class OcrImageResponse(BaseModel):
    text: str


app = FastAPI(title="Novelvoice Local API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/text/preprocess", response_model=PreprocessResponse)
def preprocess(request: PreprocessRequest) -> PreprocessResponse:
    return PreprocessResponse(segments=preprocess_text(request.rawText))


@app.post("/ocr/image", response_model=OcrImageResponse)
def read_ocr_image(request: OcrImageRequest) -> OcrImageResponse:
    try:
        text = read_text_from_image_data_url(request.imageDataUrl)
    except OcrError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc

    return OcrImageResponse(text=text)
