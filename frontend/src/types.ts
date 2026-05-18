export type NarrationSegment = {
  text: string;
  type: "dialogue" | "narration";
  pauseBefore: number;
  pauseAfter: number;
  meta: Record<string, unknown>;
};

export type PreprocessResponse = {
  segments: NarrationSegment[];
};

export type ScreenRegion = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type CaptureRegionResponse = {
  imageDataUrl: string;
  region: ScreenRegion;
};

export type OcrImageResponse = {
  text: string;
};

export type NovelvoiceBridge = {
  captureRegion: () => Promise<CaptureRegionResponse>;
  getRegion: () => Promise<ScreenRegion | null>;
  selectRegion: () => Promise<ScreenRegion | null>;
};

declare global {
  interface Window {
    novelvoice?: NovelvoiceBridge;
  }
}
