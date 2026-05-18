# AI ACTION LOGS

- 2026-05-17: Created initial Novelvoice MVP slice design and project task documents.
- 2026-05-17: Added Korean interpretation to the Novelvoice MVP slice design document.
- 2026-05-17: Replaced bilingual design with concise Korean-only design to reduce context and maintenance cost.
- 2026-05-17: Added concise implementation plan for Novelvoice MVP slice 1.
- 2026-05-17: Implemented and verified backend preprocessor/API tests, frontend UI tests, production build, browser preprocessing flow, and Electron binary availability.
- 2026-05-17: Fixed dialogue sentence splitting so closing straight and curly quotes stay attached to the segment.
- 2026-05-18: Changed Electron main to start and stop the FastAPI backend automatically, and added `npm start` for single-command app launch.
- 2026-05-18: Changed `npm run dev` to start FastAPI and Vite together; Vite-only mode moved to `npm run dev:renderer`.
- 2026-05-18: Fixed Windows dev script renderer launch by running the npm renderer script through `cmd.exe`.
- 2026-05-18: Updated project instructions to pause TDD unless the user explicitly asks to use it again.
- 2026-05-18: Restored the MVP slice 2 Tesseract-based screen-region OCR implementation after clarifying the requested rollback point.
- 2026-05-18: Installed Tesseract via winget, added project-local Korean tessdata, and updated OCR adapter to find the Windows install path.
- 2026-05-18: Added the NovelVoice MVP1 project overview, status, verification results, and next steps to README.md.
- 2026-05-18: Renamed README screenshot assets to match the documented `docs/images/*` paths so GitHub can render them.
