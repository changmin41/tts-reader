import { useMemo, useState } from "react";

import {
  preprocessText as defaultPreprocessText,
  readOcrImage as defaultReadOcrImage,
} from "./api";
import type { NarrationEngine } from "./narration/NarrationEngine";
import { WebSpeechNarrationEngine } from "./narration/WebSpeechNarrationEngine";
import type {
  NarrationSegment,
  NovelvoiceBridge,
  OcrImageResponse,
  PreprocessResponse,
  ScreenRegion,
} from "./types";
import "./styles.css";

type AppProps = {
  preprocessText?: (rawText: string) => Promise<PreprocessResponse>;
  readOcrImage?: (imageDataUrl: string) => Promise<OcrImageResponse>;
  screenCapture?: NovelvoiceBridge | null;
  narrationEngine?: NarrationEngine;
};

const sampleText = "......그래.\n그는 잠시 숨을 골랐다.";

export default function App({
  preprocessText = defaultPreprocessText,
  readOcrImage = defaultReadOcrImage,
  screenCapture = window.novelvoice,
  narrationEngine,
}: AppProps) {
  const engine = useMemo(
    () => narrationEngine ?? new WebSpeechNarrationEngine(),
    [narrationEngine],
  );
  const [rawText, setRawText] = useState(sampleText);
  const [segments, setSegments] = useState<NarrationSegment[]>([]);
  const [speed, setSpeed] = useState(1);
  const [currentIndex, setCurrentIndex] = useState<number | null>(null);
  const [status, setStatus] = useState("텍스트를 넣고 전처리를 실행하세요.");
  const [selectedRegion, setSelectedRegion] = useState<ScreenRegion | null>(null);
  const [ocrBusy, setOcrBusy] = useState(false);

  const currentSegment =
    currentIndex === null ? null : segments[currentIndex] ?? null;

  async function handlePreprocess() {
    try {
      setStatus("전처리 중...");
      const result = await preprocessText(rawText);
      setSegments(result.segments);
      setCurrentIndex(null);
      setStatus(`${result.segments.length}개 세그먼트를 만들었습니다.`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "전처리에 실패했습니다.");
    }
  }

  async function handleSelectRegion() {
    if (!screenCapture) {
      setStatus("화면 영역 선택은 Electron 앱에서 사용할 수 있습니다.");
      return;
    }

    try {
      setStatus("읽을 화면 영역을 드래그하세요.");
      const region = await screenCapture.selectRegion();
      setSelectedRegion(region);
      setStatus(region ? "화면 영역을 저장했습니다." : "영역 선택을 취소했습니다.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "영역 선택에 실패했습니다.");
    }
  }

  async function handleCaptureOcr() {
    if (!screenCapture) {
      setStatus("화면 캡처는 Electron 앱에서 사용할 수 있습니다.");
      return;
    }

    try {
      setOcrBusy(true);
      setStatus("선택 영역을 캡처하고 OCR 중...");
      const capture = await screenCapture.captureRegion();
      setSelectedRegion(capture.region);
      const result = await readOcrImage(capture.imageDataUrl);
      setRawText(result.text);
      setSegments([]);
      setCurrentIndex(null);
      setStatus(result.text ? "OCR 원문을 가져왔습니다." : "OCR 결과가 비어 있습니다.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "OCR에 실패했습니다.");
    } finally {
      setOcrBusy(false);
    }
  }

  function handlePlay() {
    if (segments.length === 0) {
      setStatus("먼저 전처리를 실행하세요.");
      return;
    }

    setStatus("낭독 중...");
    engine.play(segments, {
      speed,
      onSegmentChange: (index) => setCurrentIndex(index),
      onEnd: () => setStatus("낭독이 끝났습니다."),
      onError: (message) => setStatus(message),
    });
  }

  function handlePause() {
    engine.pause();
    setStatus("일시정지했습니다.");
  }

  function handleStop() {
    engine.stop();
    setCurrentIndex(null);
    setStatus("정지했습니다.");
  }

  function handleReread() {
    engine.stop();
    setCurrentIndex(null);
    handlePlay();
  }

  return (
    <main className="app-shell">
      <header className="top-bar">
        <div>
          <h1>노벨보이스</h1>
          <p>임시 텍스트로 웹소설 낭독 흐름을 먼저 검증합니다.</p>
        </div>
        <div className="status" role="status">
          {status}
        </div>
      </header>

      <section className="workspace" aria-label="낭독 작업 영역">
        <div className="editor-pane">
          <label htmlFor="raw-text">임시 OCR 원문</label>
          <div className="ocr-toolbar" aria-label="화면 OCR 도구">
            <button type="button" onClick={handleSelectRegion}>
              영역 선택
            </button>
            <button type="button" disabled={ocrBusy} onClick={handleCaptureOcr}>
              선택 영역 OCR
            </button>
            <span>
              {selectedRegion
                ? `${selectedRegion.width}x${selectedRegion.height}`
                : "선택 영역 없음"}
            </span>
          </div>
          <textarea
            id="raw-text"
            value={rawText}
            onChange={(event) => setRawText(event.target.value)}
          />
          <button type="button" onClick={handlePreprocess}>
            전처리
          </button>
        </div>

        <div className="preview-pane">
          <h2>전처리 세그먼트</h2>
          <ol className="segment-list">
            {segments.map((segment, index) => (
              <li
                className={index === currentIndex ? "active" : ""}
                key={`${segment.text}-${index}`}
              >
                <span>{segment.type === "dialogue" ? "대사" : "서술"}</span>
                <p>{segment.text}</p>
                <small>
                  앞 {segment.pauseBefore}ms / 뒤 {segment.pauseAfter}ms
                </small>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="player-bar" aria-label="재생 컨트롤">
        <div className="buttons">
          <button type="button" onClick={handlePlay}>
            읽기
          </button>
          <button type="button" onClick={handlePause}>
            일시정지
          </button>
          <button type="button" onClick={handleStop}>
            정지
          </button>
          <button type="button" onClick={handleReread}>
            다시 읽기
          </button>
        </div>

        <label className="speed-control">
          재생 속도
          <input
            aria-label="재생 속도"
            max="1.6"
            min="0.7"
            onChange={(event) => setSpeed(Number(event.target.value))}
            step="0.1"
            type="range"
            value={speed}
          />
          <strong>{speed.toFixed(1)}x</strong>
        </label>

        <div className="current-segment">
          <span>현재 문장</span>
          <p>{currentSegment?.text ?? "아직 재생 중인 문장이 없습니다."}</p>
        </div>
      </section>
    </main>
  );
}
