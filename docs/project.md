# Project: BizStrategist AI (Next.js Edition)

## 🚨 CRITICAL MAINTENANCE ALERT
**Before coding, AI must acknowledge:**
This project uses a **Dual Schema Architecture**.
1. **Client/Validation:** `lib/schema.ts` (Zod)
2. **Server/Generation:** `app/api/generate/route.ts` (Gemini Schema Object)

**Rule:** If you modify one, you **MUST** modify the other. Failure to sync these two files will cause runtime errors or AI hallucination.

---

## 1. Overview
**BizStrategist AI**는 사용자가 업로드한 비즈니스 자료(PDF, Text)를 분석하여, 실행 가능한 **9단계 비즈니스 전략 리포트**를 생성하는 AIaaS 웹 애플리케이션입니다. 
Next.js 14+ (App Router) 기반으로 구축되었으며, Google Gemini 2.5 Flash 모델을 활용하여 대용량 컨텍스트를 처리합니다.

## 2. Documentation Map (Hierarchy)
이 프로젝트의 문서는 아래의 계층 구조를 따릅니다. 바이브코딩 시 AI는 이 순서대로 문맥을 파악해야 합니다.

### Level 1: Core Principles (The Constitution)
*   **[rules.md](./rules.md)**: **(필독)** 코딩 규칙, 금지 사항, **스키마 동기화 의무**.
*   **[tech_stack.md](./tech_stack.md)**: 기술 스택 및 라이브러리 버전.

### Level 2: Architecture & Data (The Map)
*   **[data_schema.md](./data_schema.md)**: **(중요)** 데이터 모델 정의 및 Sync Protocol.
*   **[system_architecture.md](./system_architecture.md)**: 폴더 구조 및 데이터 흐름.

### Level 3: Implementation Details (The Logic)
*   **[ai_logic.md](./ai_logic.md)**: Gemini API 프롬프트 및 멀티모달 처리 로직.
*   **[ui_ux.md](./ui_ux.md)**: UI 컴포넌트 매핑 및 디자인 시스템.

### Level 4: Context (The Goal)
*   **[prd.md](./prd.md)**: 기능 요구사항.
*   **[user_flow.md](./user_flow.md)**: 사용자 흐름.
*   **[roadmap.md](./roadmap.md)**: 향후 확장 계획.
*   **[debug_guide.md](./debug_guide.md)**: 트러블슈팅 가이드.
*   **[deployment.md](./deployment.md)**: 배포 가이드.

## 3. Key Features
- **Engine:** Google Gemini 2.5 Flash.
- **Framework:** Next.js App Router.
- **Validation:** Zod (Client) + JSON Schema (Server).
- **UI:** Maeil Biz Style (News Portal Aesthetic).