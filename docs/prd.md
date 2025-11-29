# Product Requirements Document (PRD)

## 1. Product Overview
- **Name:** BizStrategist AI
- **Goal:** 복잡한 비즈니스 문서(PDF, TXT)를 분석하여 즉시 실행 가능한 9단계 전략 리포트로 변환.
- **Target User:** 초기 창업자, 비즈니스 전략가, 기획자.

## 2. Key Features
### 2.1 Input System (`app/page.tsx`)
- **File Upload:** PDF 및 TXT 파일 지원. Drag & Drop 인터페이스.
- **Text Input:** 직접 텍스트 입력 지원 (Fallback).
- **Processing:** 파일을 Base64로 변환하여 API 전송.

### 2.2 Intelligence Engine (`app/api/generate/route.ts`)
- **Model:** Google Gemini 2.5 Flash.
- **Output:** 사전에 정의된 9개 섹션의 JSON 구조.
- **Context Handling:** 대용량 문서 처리를 위한 긴 컨텍스트 윈도우 활용.

### 2.3 Reporting Dashboard (`components/report-view.tsx`)
- **Structure:** 9단계 전략 프레임워크 시각화.
  1. Insight Integration
  2. Strategic Positioning
  3. OKR (Objectives & Key Results)
  4. Business Model
  5. Strategy Roadmap
  6. Execution Blueprint
  7. Early Warning System
  8. Validation & Pivot
  9. Strategic Operating System
- **Navigation:** 좌측 목차(TOC)를 통한 섹션 이동.
- **UI Theme:** "Maeil Biz Style" (신뢰감 있는 오렌지/블랙/화이트 뉴스 테마).
- **Functionality:** 브라우저 인쇄 지원 (Print-friendly CSS).

## 3. User Experience Goals
- **Speed:** 로딩 중 3초 간격으로 진행 상황(Step) 메시지를 보여주어 체감 대기 시간 감소.
- **Clarity:** 복잡한 전략을 표, 리스트, 카드 형태로 구조화하여 가독성 극대화.
- **Reliability:** AI 할루시네이션 최소화를 위한 JSON Schema 강제.
