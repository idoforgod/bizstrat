# Coding Rules & Standards

이 문서는 BizStrategist AI 프로젝트의 "헌법"입니다. AI 에이전트는 이 규칙을 엄격히 준수해야 합니다.

## 1. 🚨 Zero Tolerance: Schema Synchronization
이 프로젝트는 **Client(Zod)**와 **Server(Gemini)** 간의 데이터 구조 일치가 생명입니다.

- **Rule:** `lib/schema.ts`의 `Zod Schema`를 수정하는 경우, **반드시** `app/api/generate/route.ts` 내의 `geminiSchema` 객체도 동일한 구조로 수정해야 합니다.
- **Prohibited:** 한쪽 파일만 수정하고 커밋하는 행위는 엄격히 금지됩니다.
- **Check:** 코드를 작성하기 전, 항상 `docs/data_schema.md`의 최신 상태를 확인하십시오.

## 2. Framework & Architecture
- **App Router Only:** `pages/` 디렉토리를 생성하지 마십시오. 모든 라우팅은 `app/` 내에서 처리합니다.
- **Server Components:** 기본적으로 Server Component를 사용하고, 인터랙션이 필요한 말단 컴포넌트(`report-view.tsx` 등)에만 `'use client'`를 적용합니다.
- **No Backend Logic in Client:** API Key 접근, DB 연결 등은 반드시 `app/api/` 라우트 핸들러에서 수행합니다.

## 3. Type Safety (SSOT)
- **Source of Truth:** 모든 타입 정의는 `lib/schema.ts`에서 `z.infer`를 통해 추출된 타입을 사용합니다. `types.ts`나 개별 파일 내 인터페이스 정의를 지양합니다.
- **Strict TypeScript:** `any` 사용 금지. 불가피한 경우 주석으로 타당한 이유를 명시해야 합니다.

## 4. UI/UX & Styling
- **News Portal Style:** 
  - `rounded-xl` 사용 금지. `rounded-sm` 또는 `rounded-none`을 사용하여 전문적이고 날카로운 인상을 유지합니다.
  - Primary Color: `#f37321` (Orange).
- **Tailwind Only:** CSS 파일(`globals.css` 제외)을 별도로 생성하지 마십시오.
- **Shadcn Compatible:** 클래스 병합 시 `cn()` 유틸리티를 사용합니다.

## 5. File Naming Conventions
- **Components:** `PascalCase.tsx` (e.g., `ReportView.tsx`)
- **Utilities/Hooks:** `camelCase.ts` (e.g., `useScroll.ts`, `schema.ts`)
- **App Routes:** `kebab-case` 폴더 + `route.ts` / `page.tsx`