import sys
import unittest
from pathlib import Path


sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.preprocessor import preprocess_text


class PreprocessorTest(unittest.TestCase):
    def test_empty_text_returns_no_segments(self):
        self.assertEqual(preprocess_text(""), [])

    def test_preprocess_normalizes_ellipsis_and_marks_dialogue(self):
        segments = preprocess_text("......그래.")

        self.assertEqual(segments[0]["text"], "...그래.")
        self.assertEqual(segments[0]["type"], "dialogue")
        self.assertEqual(segments[0]["pauseBefore"], 300)
        self.assertGreaterEqual(segments[0]["pauseAfter"], 600)

    def test_preprocess_marks_plain_sentence_as_narration(self):
        segments = preprocess_text("그는 잠시 숨을 골랐다.")

        self.assertEqual(segments[0]["text"], "그는 잠시 숨을 골랐다.")
        self.assertEqual(segments[0]["type"], "narration")

    def test_preprocess_keeps_closing_quote_with_dialogue(self):
        segments = preprocess_text('"그래."')

        self.assertEqual(segments[0]["text"], '"그래."')
        self.assertEqual(segments[0]["type"], "dialogue")

    def test_preprocess_keeps_closing_curly_quote_with_dialogue(self):
        segments = preprocess_text("“그래.”")

        self.assertEqual(segments[0]["text"], "“그래.”")
        self.assertEqual(segments[0]["type"], "dialogue")

    def test_preprocess_splits_long_sentence_into_chunks(self):
        raw_text = (
            "그는 오래된 문을 열고 안으로 들어섰지만, 방 안에는 아무도 없었고, "
            "창밖에서는 비가 계속 내리고 있었으며, 먼 곳에서 들려오는 종소리만이 "
            "그의 발걸음을 붙잡고 있었다."
        )

        segments = preprocess_text(raw_text, max_chunk_length=45)

        self.assertGreater(len(segments), 1)
        self.assertTrue(all(len(segment["text"]) <= 45 for segment in segments))

    def test_preprocess_adds_pause_hints_from_punctuation(self):
        segments = preprocess_text("잠깐, 기다려. 정말로?")

        self.assertGreaterEqual(segments[0]["pauseAfter"], 500)
        self.assertGreaterEqual(segments[1]["pauseAfter"], 650)


if __name__ == "__main__":
    unittest.main()
