import type { OcrImageResponse, PreprocessResponse } from "./types";

const API_BASE_URL = "http://127.0.0.1:8000";

export async function preprocessText(rawText: string): Promise<PreprocessResponse> {
  const response = await fetch(`${API_BASE_URL}/text/preprocess`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ rawText }),
  });

  if (!response.ok) {
    throw new Error("전처리에 실패했습니다.");
  }

  return response.json();
}

export async function readOcrImage(imageDataUrl: string): Promise<OcrImageResponse> {
  const response = await fetch(`${API_BASE_URL}/ocr/image`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ imageDataUrl }),
  });

  if (!response.ok) {
    const detail = await response.json().catch(() => null);
    throw new Error(detail?.detail ?? "OCR에 실패했습니다.");
  }

  return response.json();
}
