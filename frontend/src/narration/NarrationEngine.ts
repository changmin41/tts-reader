import type { NarrationSegment } from "../types";

export type PlayOptions = {
  speed: number;
  onSegmentChange: (index: number, segment: NarrationSegment) => void;
  onEnd: () => void;
  onError: (message: string) => void;
};

export type NarrationEngine = {
  play: (segments: NarrationSegment[], options: PlayOptions) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
};
