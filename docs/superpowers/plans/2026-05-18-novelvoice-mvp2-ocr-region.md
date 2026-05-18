# Novelvoice MVP 2 OCR Region Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let the user select a screen text region, manually capture it, OCR it, and send the recognized text into the existing preprocessing and narration flow.

**Architecture:** Electron owns region selection and desktop capture through IPC. React owns user controls and reuses the existing raw text, preprocessing, segment preview, and narration flow. FastAPI exposes an OCR endpoint backed by `backend/app/ocr.py`.

**Tech Stack:** Electron, React, TypeScript, FastAPI, pytesseract/Pillow, Vitest, Node test runner

---

## Tasks

### Task 1: Backend OCR API

- [x] Create `backend/app/ocr.py` with `read_text_from_image_data_url(data_url: str) -> str`.
- [x] Return clear runtime errors when OCR dependencies or Tesseract are unavailable.
- [x] Add `POST /ocr/image` to `backend/app/main.py`.

### Task 2: Electron Region Selection And Capture

- [x] Add `electron/preload.cjs` and expose `selectRegion`, `getRegion`, and `captureRegion`.
- [x] Register IPC handlers in `electron/main.cjs`.
- [x] Create a transparent fullscreen overlay for drag selection.
- [x] Capture the saved region with Electron `desktopCapturer`.

### Task 3: React OCR Flow

- [x] Add OCR and Electron bridge types.
- [x] Add API client for `/ocr/image`.
- [x] Add UI controls for region selection and capture/OCR.
- [x] Put OCR text into the existing raw text field and run the existing preprocess flow on user action.
