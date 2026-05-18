# CONTEXT

Current task: restore Novelvoice MVP slice 2 before open-source OCR engine switch.

Approved direction:

- Electron + React desktop UI.
- FastAPI backend.
- MVP 2 has Electron screen-region selection and capture.
- OCR uses Tesseract through `backend/app/ocr.py`.
- OCR result flows into existing `/text/preprocess` and narration.
- Use temporary frontend speech adapter instead of production local TTS.
- Focus on web-novel preprocessing and playback flow.
- TDD is currently paused. Use it only if the user explicitly asks for it again.
- Prefer direct small fixes plus targeted verification to reduce token use.

Implemented:

- `backend/app/preprocessor.py`
- `backend/app/main.py`
- `backend/app/ocr.py`
- `frontend/src/App.tsx`
- `frontend/src/narration/WebSpeechNarrationEngine.ts`
- `electron/main.cjs`
- `electron/preload.cjs`

Run:

- App: `npm start`
- Electron main starts FastAPI automatically.
- Dev browser mode: `npm run dev` starts FastAPI and Vite together.
- Renderer only: `npm run dev:renderer`.
- Optional Electron dev renderer: run `npm run dev`, then run Electron with `NOVELVOICE_RENDERER_URL=http://127.0.0.1:5173 npm run electron`.
- Tesseract is installed at `C:\Program Files\Tesseract-OCR\tesseract.exe`.
- OCR uses project tessdata from `backend/tessdata` for `kor+eng`.

Out of scope for current slice:

- Automatic repeated OCR.
- Automatic page turning.
- Browser DOM access.
- Real local neural TTS model.
- Emotion inference.
- Character voices.
- DRM or capture-protection bypass.

Rejected or paused:

- 2026-05-18: Rejected switching MVP2 OCR adapter to PaddleOCR/EasyOCR for now; restored the previous Tesseract-based MVP2 state.
- 2026-05-18: Installed Tesseract and added project-local Korean/English tessdata for OCR.
