import type { NarrationEngine, PlayOptions } from "./NarrationEngine";
import type { NarrationSegment } from "../types";

export class WebSpeechNarrationEngine implements NarrationEngine {
  private stopped = false;
  private paused = false;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private pauseTimer: number | null = null;

  play(segments: NarrationSegment[], options: PlayOptions): void {
    this.stop();
    this.stopped = false;
    this.paused = false;

    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
      options.onError("이 환경에서는 임시 TTS를 사용할 수 없습니다.");
      return;
    }

    void this.playFrom(segments, options, 0);
  }

  pause(): void {
    this.paused = true;
    window.speechSynthesis.pause();
  }

  resume(): void {
    this.paused = false;
    window.speechSynthesis.resume();
  }

  stop(): void {
    this.stopped = true;
    this.paused = false;
    if (this.pauseTimer !== null) {
      window.clearTimeout(this.pauseTimer);
      this.pauseTimer = null;
    }
    window.speechSynthesis.cancel();
  }

  private async playFrom(
    segments: NarrationSegment[],
    options: PlayOptions,
    index: number,
  ): Promise<void> {
    if (this.stopped) {
      return;
    }
    if (index >= segments.length) {
      options.onEnd();
      return;
    }

    const segment = segments[index];
    options.onSegmentChange(index, segment);
    await this.wait(segment.pauseBefore);
    if (this.stopped) {
      return;
    }

    await this.speak(segment, options.speed);
    await this.wait(segment.pauseAfter);
    await this.playFrom(segments, options, index + 1);
  }

  private speak(segment: NarrationSegment, speed: number): Promise<void> {
    return new Promise((resolve, reject) => {
      const utterance = new SpeechSynthesisUtterance(segment.text);
      utterance.lang = "ko-KR";
      utterance.rate = speed;
      utterance.onend = () => resolve();
      utterance.onerror = () => reject(new Error("낭독 중 오류가 발생했습니다."));
      this.currentUtterance = utterance;
      window.speechSynthesis.speak(utterance);
    });
  }

  private wait(ms: number): Promise<void> {
    return new Promise((resolve) => {
      this.pauseTimer = window.setTimeout(resolve, ms);
    });
  }
}
