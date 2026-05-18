import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import App from "./App";
import type { NarrationEngine } from "./narration/NarrationEngine";
import type { NovelvoiceBridge } from "./types";

afterEach(() => {
  cleanup();
});

const segments = [
  {
    text: "...그래.",
    type: "dialogue" as const,
    pauseBefore: 300,
    pauseAfter: 650,
    meta: {},
  },
  {
    text: "그는 잠시 숨을 골랐다.",
    type: "narration" as const,
    pauseBefore: 0,
    pauseAfter: 650,
    meta: {},
  },
];

describe("App", () => {
  it("preprocesses text and renders narration segments", async () => {
    const preprocess = vi.fn().mockResolvedValue({ segments });
    const engine = fakeEngine();

    render(<App preprocessText={preprocess} narrationEngine={engine} />);

    fireEvent.change(screen.getByLabelText("임시 OCR 원문"), {
      target: { value: "......그래.\n그는 잠시 숨을 골랐다." },
    });
    fireEvent.click(screen.getByRole("button", { name: "전처리" }));

    await waitFor(() => expect(preprocess).toHaveBeenCalled());
    expect(screen.getByText("...그래.")).toBeInTheDocument();
    expect(screen.getByText("그는 잠시 숨을 골랐다.")).toBeInTheDocument();
  });

  it("passes segments and speed to the narration engine", async () => {
    const preprocess = vi.fn().mockResolvedValue({ segments });
    const engine = fakeEngine();

    render(<App preprocessText={preprocess} narrationEngine={engine} />);

    fireEvent.change(screen.getByLabelText("임시 OCR 원문"), {
      target: { value: "......그래." },
    });
    fireEvent.click(screen.getByRole("button", { name: "전처리" }));
    await screen.findByText("...그래.");

    fireEvent.change(screen.getByLabelText("재생 속도"), {
      target: { value: "1.2" },
    });
    fireEvent.click(screen.getByRole("button", { name: "읽기" }));

    expect(engine.play).toHaveBeenCalledWith(segments, {
      speed: 1.2,
      onSegmentChange: expect.any(Function),
      onEnd: expect.any(Function),
      onError: expect.any(Function),
    });
  });

  it("captures a selected region and fills OCR text", async () => {
    const preprocess = vi.fn().mockResolvedValue({ segments });
    const readOcrImage = vi.fn().mockResolvedValue({ text: "새 페이지 문장." });
    const screenCapture: NovelvoiceBridge = {
      captureRegion: vi.fn().mockResolvedValue({
        imageDataUrl: "data:image/png;base64,AAAA",
        region: { x: 10, y: 20, width: 300, height: 400 },
      }),
      getRegion: vi.fn(),
      selectRegion: vi.fn().mockResolvedValue({
        x: 10,
        y: 20,
        width: 300,
        height: 400,
      }),
    };

    render(
      <App
        preprocessText={preprocess}
        readOcrImage={readOcrImage}
        screenCapture={screenCapture}
        narrationEngine={fakeEngine()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "영역 선택" }));
    await screen.findByText("300x400");

    fireEvent.click(screen.getByRole("button", { name: "선택 영역 OCR" }));

    await waitFor(() =>
      expect(readOcrImage).toHaveBeenCalledWith("data:image/png;base64,AAAA"),
    );
    expect(screen.getByLabelText("임시 OCR 원문")).toHaveValue("새 페이지 문장.");
  });
});

function fakeEngine(): NarrationEngine {
  return {
    play: vi.fn(),
    pause: vi.fn(),
    stop: vi.fn(),
    resume: vi.fn(),
  };
}
