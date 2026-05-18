# 노벨보이스 MVP 1단계 설계

## 목표

실제 OCR/TTS 모델 전에, 임시 텍스트 입력을 웹소설 낭독용 세그먼트로 전처리하고 임시 TTS로 읽어보는 최소 앱을 만든다.

검증 질문:

- 일반 TTS보다 문장 끊김이 덜 어색한가?
- 말줄임표, 대사, 긴 문장이 들을 만한가?
- 전처리 결과를 보며 개선할 수 있는 구조인가?

## 이번 단계 포함

- Electron + React + TypeScript 데스크톱 UI
- FastAPI 로컬 백엔드
- `/text/preprocess` API
- 임시 텍스트 입력
- OCR 원문 미리보기
- 전처리 세그먼트 미리보기
- 읽기, 일시정지, 정지, 다시 읽기
- 속도 조절
- 현재 읽는 문장 표시
- 테스트 가능한 전처리 로직

## 이번 단계 제외

- 실제 화면 영역 지정
- 실제 OCR 엔진
- 실제 로컬 신경망 TTS
- 감정 추론
- 캐릭터별 음성
- 다중 화자
- DRM/캡처 방지 우회
- 자동 스크롤/페이지 넘김

## 구조

```text
Electron + React
  -> POST /text/preprocess
FastAPI
  -> 순수 Python 전처리기

React
  -> NarrationEngine
  -> 임시 Web Speech/System Speech 어댑터
```

전처리기는 FastAPI와 분리한다. 나중에 OCR이나 실제 TTS를 붙여도 같은 세그먼트 구조를 재사용한다.

## 세그먼트 계약

```ts
type NarrationSegment = {
  text: string;
  type: "dialogue" | "narration";
  pauseBefore: number;
  pauseAfter: number;
  meta: Record<string, unknown>;
};
```

감정, 화자, 스타일은 1단계에서 넣지 않는다. 나중에 선택 필드로 확장한다.

## 전처리 규칙

- 이상한 줄바꿈 정리
- 중복 공백 제거
- OCR 잡문자 완화
- 반복 점/말줄임표를 `...`로 정규화
- 문장 단위 분리
- 긴 문장 청크 분리
- 대사/서술 구분
- 쉼표, 마침표, 말줄임표 기반 pause 힌트 생성

## 완료 기준

- 텍스트를 붙여 넣고 전처리할 수 있다.
- 전처리된 세그먼트를 미리 볼 수 있다.
- 읽기/일시정지/정지/다시 읽기가 동작한다.
- 속도 조절이 낭독에 반영된다.
- 현재 읽는 문장이 표시된다.
- 전처리 핵심 로직 테스트가 통과한다.
