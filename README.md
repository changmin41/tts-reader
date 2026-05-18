# NovelVoice

웹소설 텍스트를 전처리하고 임시 TTS로 낭독하는 로컬 데스크톱 리더입니다.

실제 OCR 및 로컬 신경망 TTS 모델을 붙이기 전에  
텍스트 입력 → 전처리 → 세그먼트 생성 → 임시 낭독 흐름을 먼저 검증하기 위한 MVP 단계 프로젝트입니다.

---

# 프로젝트 개요

## 프로젝트 목적

실제 OCR 및 감정형 TTS 모델을 연동하기 전에  
웹소설 낭독에 필요한 핵심 사용자 흐름과 전처리 로직을 먼저 검증하는 것을 목표로 했습니다.

## 주요 기능 설명

- 웹소설 텍스트 입력
- 전처리 기반 세그먼트 생성
- 대사 / 서술 구분
- 임시 TTS 낭독
- 현재 읽는 문장 표시
- 재생 속도 조절

## 어떤 문제를 해결하는지

기존 TTS는 웹소설 특유의 문장 구조와 대사를 고려하지 않고 단순히 읽기만 하기 때문에 몰입감이 떨어집니다.

NovelVoice는 웹소설 문장을 전처리하여:

- 대사와 서술을 구분하고
- 말줄임표와 쉼표 기반 pause를 생성하며
- 낭독 가능한 단위로 세그먼트를 분리해

더 자연스러운 낭독 흐름을 만드는 것을 목표로 합니다.

## 프로젝트 진행 배경

감정형 로컬 TTS 리더를 만들기 전에  
실제 사용자 흐름과 전처리 파이프라인이 정상적으로 동작하는지 먼저 검증하기 위해 MVP1을 진행했습니다.

---

# 화면 미리보기

## 앱 메인 화면

> 텍스트 입력, 전처리 결과, 낭독 컨트롤을 확인할 수 있는 메인 화면

![앱 메인 화면](./docs/images/app-main.png)

---

## 선택 영역 드래그 화면

> OCR 연결 예정인 화면 영역 지정 흐름

![선택 영역 드래그](./docs/images/area-drag.png)

---

## OCR 처리 화면

> 선택 영역 OCR 처리 흐름 예시

![OCR 처리](./docs/images/ocr-process.png)

---

## 텍스트 전처리 화면

> 웹소설 원문을 세그먼트로 전처리한 결과 화면

![텍스트 전처리](./docs/images/text-preprocess.png)

---

# 기술 스택

## Frontend

- React
- TypeScript
- Vite
- Electron

## Backend

- FastAPI
- Python

## Temporary TTS

- Web Speech API

## AI Agent

- Claude Code
- Codex CLI
- Gemini CLI

---

# 주요 기능

- 웹소설 텍스트 입력 및 전처리
- 대사 / 서술 기반 세그먼트 분리
- pause 힌트 생성
- 임시 TTS 낭독
- 읽기 / 일시정지 / 정지 / 다시 읽기
- 현재 읽는 문장 표시
- 재생 속도 조절

---

# 전처리 처리 범위

- 이상한 줄바꿈 정리
- 중복 공백 제거
- OCR 잡문자 완화
- 반복 점 및 말줄임표 정규화
- 문장 단위 분리
- 긴 문장 청크 분리
- 대사 / 서술 구분
- 쉼표 / 마침표 / 말줄임표 기반 pause 생성
- 열린 따옴표부터 닫힌 따옴표까지 하나의 대사 세그먼트로 처리

---

# 프로젝트 구조

```text
novelvoice/
 ├── apps/
 │   ├── desktop/
 │   ├── frontend/
 │   └── backend/
 │
 ├── docs/
 │   ├── images/
 │   ├── specs/
 │   └── plans/
 │
 ├── tests/
 └── scripts/
```

---

# 실행 방법

## 1. 프로젝트 설치

```bash
npm install
```

---

## 2. 백엔드 실행

```bash
npm run backend
```

---

## 3. 프론트엔드 실행

```bash
npm run dev
```

---

## 4. Electron 앱 실행

```bash
npm start
```

---

# 세그먼트 구조

```tsx
type NarrationSegment = {
  text: string;
  type: "dialogue" | "narration";
  pauseBefore: number;
  pauseAfter: number;
  meta: Record<string, unknown>;
};
```

---

# 검증 결과

2026-05-18 기준 로컬 환경에서 아래 검증을 완료했습니다.

| 항목                             | 결과                    |
| -------------------------------- | ----------------------- |
| 백엔드 테스트                    | 9 passed                |
| 프론트엔드 테스트                | 1 file / 3 tests passed |
| Electron 및 개발 스크립트 테스트 | 5 tests / 0 fail        |
| 빌드                             | Vite build 완료         |

---

# MVP1 범위에서 제외한 기능

- 실제 OCR 엔진 연동
- 실제 로컬 신경망 TTS
- 감정 추론
- 캐릭터별 음성
- 다중 화자
- DRM 우회
- 자동 스크롤
- 페이지 자동 넘김

---

# AI 에이전트 활용 방식

## 사용한 도구

- Claude Code
- Codex CLI
- Gemini CLI

## 어떤 작업에 활용했는지

- 전처리 로직 설계
- Electron 구조 설계
- FastAPI API 설계
- 테스트 코드 작성
- 문서 정리
- README 작성
- 리팩터링
- 개발 계획 수립

## 문서 기반 작업 방식

프로젝트 진행 시:

- spec 문서
- plan 문서
- TODO 문서

를 기반으로 단계별 구현을 진행했습니다.

## 프롬프트 전략

- 기능 단위로 작업 분리
- 구현 범위 제한
- 테스트 우선 검증
- MVP 범위 외 기능 차단
- 문서 기반 컨텍스트 유지

## 코드 검증 방식

- pytest 기반 백엔드 테스트
- 프론트엔드 테스트
- Electron 실행 검증
- Vite build 검증

---

# 트러블 슈팅

## 문제 상황

Electron 실행 시 FastAPI 백엔드와 프론트엔드 개발 서버를 동시에 실행해야 했습니다.

## 원인

Electron 단독 실행만으로는 백엔드 API 연결이 되지 않았고  
개발 환경마다 실행 순서 문제가 발생했습니다.

## 해결 방법

Electron 실행 전에:

- FastAPI 서버 실행
- Vite 개발 서버 실행

을 자동으로 연결하는 개발 스크립트 구조를 구성했습니다.

---

# 회고

## 어려웠던 점

- 웹소설 특유의 문장 구조를 일반 문장 처리와 다르게 다뤄야 했습니다.
- 대사와 서술을 안정적으로 구분하는 규칙 설계가 어려웠습니다.

## 개선하고 싶은 점

- 실제 OCR 연결
- 감정 기반 pause 개선
- 실제 로컬 TTS 모델 교체
- 화자 분리 기능 추가

## 새롭게 배운 점

- Electron + FastAPI 구조
- 전처리 파이프라인 설계
- Web Speech 기반 낭독 흐름 제어
- 데스크톱 앱 구조 설계

## AI 에이전트를 사용하며 느낀 점

AI 에이전트를 단순 코드 생성 도구가 아니라:

- 문서 기반 설계
- 구현 범위 관리
- 테스트 보조
- 리팩터링 보조

형태로 활용하는 방식이 중요하다는 점을 느꼈습니다.

---

# 참고 자료

## 공식 문서

- Electron
- React
- FastAPI
- Web Speech API
- TypeScript

## 참고 사이트

- MDN Web Docs
- FastAPI Docs
- Electron Docs

## 사용 라이브러리

- React
- Electron
- FastAPI
- Vite
- TypeScript
