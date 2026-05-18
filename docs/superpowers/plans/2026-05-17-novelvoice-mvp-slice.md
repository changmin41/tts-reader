# 노벨보이스 MVP 1단계 구현 계획

> 보관용 과거 계획이다. 현재 작업 지침으로 사용하지 않는다.
> 현재 프로젝트에서는 TDD를 잠시 끈다. 사용자가 명시적으로 다시 요청할 때만 TDD를 사용한다.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 임시 텍스트 입력을 전처리해 웹소설 낭독 세그먼트로 만들고, Electron/React UI에서 임시 TTS로 재생한다.

**Architecture:** FastAPI는 전처리 API만 담당한다. React/Electron은 입력, 미리보기, 재생 제어를 담당한다. 실제 OCR/TTS는 교체 가능한 경계 뒤로 미룬다.

**Tech Stack:** Python, FastAPI, unittest, React, TypeScript, Electron, Vite, Vitest

---

## 파일 구조

- `backend/app/preprocessor.py`: 순수 전처리 로직
- `backend/app/main.py`: FastAPI 앱과 `/text/preprocess`
- `backend/tests/test_preprocessor.py`: 전처리 테스트
- `backend/tests/test_api.py`: API 계약 테스트
- `frontend/src/types.ts`: 세그먼트 타입
- `frontend/src/api.ts`: FastAPI 호출
- `frontend/src/narration/NarrationEngine.ts`: 낭독 엔진 인터페이스
- `frontend/src/narration/WebSpeechNarrationEngine.ts`: 임시 TTS 구현
- `frontend/src/App.tsx`: 리더 UI
- `frontend/src/App.test.tsx`: UI 동작 테스트
- `electron/main.ts`: Electron 진입점

## 작업

### Task 1: 백엔드 전처리기

- [보류] TDD 실패 테스트 작성 단계. 현재는 사용자가 명시적으로 요청할 때만 수행한다.
- [ ] `backend/app/preprocessor.py` 최소 구현
- [ ] 필요 시 기존 테스트 또는 수동 확인으로 검증

핵심 테스트:

```python
def test_preprocess_normalizes_ellipsis_and_marks_dialogue():
    segments = preprocess_text("......그래.")
    assert segments[0]["text"] == "...그래."
    assert segments[0]["type"] == "dialogue"
    assert segments[0]["pauseBefore"] == 300
    assert segments[0]["pauseAfter"] >= 600
```

### Task 2: FastAPI API

- [보류] TDD 실패 테스트 작성 단계. 현재는 사용자가 명시적으로 요청할 때만 수행한다.
- [ ] `backend/app/main.py` 구현
- [ ] 필요 시 기존 테스트 또는 수동 확인으로 검증

### Task 3: 프론트엔드 앱 뼈대

- [ ] Vite React/Electron 최소 설정 생성
- [ ] 타입, API 클라이언트, 낭독 엔진 경계 생성
- [ ] `App.tsx` 구현
- [ ] 필요 시 기존 테스트 또는 수동 확인으로 검증

### Task 4: 실행 검증

- [ ] 백엔드 테스트 전체 실행
- [ ] 프론트엔드 테스트 전체 실행
- [ ] FastAPI 개발 서버 실행
- [ ] Electron/Vite 개발 서버 실행
- [ ] 샘플 텍스트로 전처리와 재생 수동 확인
