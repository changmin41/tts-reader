import sys
import unittest
from pathlib import Path


sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from fastapi.testclient import TestClient

from app.main import app


class PreprocessApiTest(unittest.TestCase):
    def test_preprocess_endpoint_returns_segments(self):
        client = TestClient(app)

        response = client.post(
            "/text/preprocess",
            json={"rawText": "......그래.\n그는 잠시 숨을 골랐다."},
        )

        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body["segments"][0]["text"], "...그래.")
        self.assertEqual(body["segments"][0]["type"], "dialogue")
        self.assertEqual(body["segments"][1]["type"], "narration")

    def test_ocr_endpoint_rejects_invalid_image_data(self):
        client = TestClient(app)

        response = client.post("/ocr/image", json={"imageDataUrl": "not-an-image"})

        self.assertEqual(response.status_code, 422)
        self.assertIn("Image data", response.json()["detail"])


if __name__ == "__main__":
    unittest.main()
