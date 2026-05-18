import re
from typing import Any


Segment = dict[str, Any]

_SENTENCE_END_RE = re.compile(r"(.+?(?:[.!?。！？][\"'”’)]*|$))", re.DOTALL)
_GARBAGE_RE = re.compile(r"[^\w\s가-힣ㄱ-ㅎㅏ-ㅣ.,!?…\"'“”‘’\-—~()]")
_QUOTE_PAIRS = {
    '"': '"',
    "'": "'",
    "“": "”",
    "‘": "’",
}


def preprocess_text(raw_text: str, max_chunk_length: int = 80) -> list[Segment]:
    text = _normalize_text(raw_text)
    if not text:
        return []

    segments: list[Segment] = []
    for sentence in _split_sentences(text):
        for chunk in _split_long_sentence(sentence, max_chunk_length):
            segment_text = chunk.strip()
            if segment_text:
                segments.append(_build_segment(segment_text))
    return segments


def _normalize_text(raw_text: str) -> str:
    text = raw_text.replace("…", "...")
    text = re.sub(r"\.{3,}", "...", text)
    text = _GARBAGE_RE.sub("", text)
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\s*\n+\s*", " ", text)
    return text.strip()


def _split_sentences(text: str) -> list[str]:
    protected_text = text.replace("...", "<ELLIPSIS>")
    sentences: list[str] = []
    index = 0

    while index < len(protected_text):
        quote = protected_text[index]
        if quote in _QUOTE_PAIRS:
            close_index = protected_text.find(_QUOTE_PAIRS[quote], index + 1)
            end = len(protected_text) if close_index == -1 else close_index + 1
            sentences.append(protected_text[index:end])
            index = end
            continue

        next_quote_indexes = [
            protected_text.find(open_quote, index)
            for open_quote in _QUOTE_PAIRS
            if protected_text.find(open_quote, index) != -1
        ]
        end = min(next_quote_indexes) if next_quote_indexes else len(protected_text)
        sentences.extend(_split_plain_sentences(protected_text[index:end]))
        index = end

    sentences = [sentence.replace("<ELLIPSIS>", "...").strip() for sentence in sentences]
    return [sentence for sentence in sentences if sentence]


def _split_plain_sentences(text: str) -> list[str]:
    return [match.group(1).strip() for match in _SENTENCE_END_RE.finditer(text)]


def _split_long_sentence(sentence: str, max_chunk_length: int) -> list[str]:
    if len(sentence) <= max_chunk_length:
        return [sentence]
    if _is_quoted_dialogue(sentence):
        return [sentence]

    chunks: list[str] = []
    current = ""
    parts = re.split(r"([,，])", sentence)
    merged_parts = [
        (parts[index] + parts[index + 1]).strip()
        if index + 1 < len(parts) and parts[index + 1] in {",", "，"}
        else parts[index].strip()
        for index in range(0, len(parts), 2)
    ]

    for part in merged_parts:
        if not part:
            continue
        if len(part) > max_chunk_length:
            if current:
                chunks.append(current.strip())
                current = ""
            chunks.extend(_split_by_words(part, max_chunk_length))
            continue
        candidate = f"{current} {part}".strip()
        if len(candidate) <= max_chunk_length:
            current = candidate
        else:
            if current:
                chunks.append(current.strip())
            current = part

    if current:
        chunks.append(current.strip())
    return chunks


def _split_by_words(text: str, max_chunk_length: int) -> list[str]:
    chunks: list[str] = []
    current = ""
    for word in text.split():
        candidate = f"{current} {word}".strip()
        if len(candidate) <= max_chunk_length:
            current = candidate
        else:
            if current:
                chunks.append(current)
            current = word
    if current:
        chunks.append(current)
    return chunks


def _build_segment(text: str) -> Segment:
    segment_type = "dialogue" if _looks_like_dialogue(text) else "narration"
    return {
        "text": text,
        "type": segment_type,
        "pauseBefore": _pause_before(text, segment_type),
        "pauseAfter": _pause_after(text),
        "meta": {},
    }


def _looks_like_dialogue(text: str) -> bool:
    stripped = text.strip()
    return stripped.startswith(("...", "\"", "'", "“", "‘", "-"))


def _is_quoted_dialogue(text: str) -> bool:
    stripped = text.strip()
    return any(
        stripped.startswith(open_quote) and stripped.endswith(close_quote)
        for open_quote, close_quote in _QUOTE_PAIRS.items()
    )


def _pause_before(text: str, segment_type: str) -> int:
    if text.startswith("..."):
        return 300
    if segment_type == "dialogue":
        return 150
    return 0


def _pause_after(text: str) -> int:
    stripped = text.rstrip("\"'”’)")
    if stripped.endswith("..."):
        return 700
    if stripped.endswith(("?", "!", "？", "！")):
        return 700
    if stripped.endswith((".", "。")):
        return 650
    if "," in stripped or "，" in stripped:
        return 500
    return 350
