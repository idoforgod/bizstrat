# UI/UX Design System

## 1. Concept: "Maeil Biz Style"
신뢰감을 주는 정통 경제 신문사(매일경제, 한국경제 등)의 웹사이트 디자인을 차용했습니다.

## 2. Design Tokens
- **Primary Color:** `#f37321` (Orange) - 핵심 강조색.
- **Typography:** `Noto Sans KR` (구글 폰트).
- **Layout:**
  - **Boxy:** 둥근 모서리(`rounded`)를 배제하고 직각(`rounded-sm` or none) 사용.
  - **Borders:** 섹션 구분을 위해 명확한 `border-gray-200` 또는 `border-black` 사용.
  - **Density:** 정보 밀도가 높은 리스트 및 테이블 뷰.

## 3. Component Patterns (`components/report-view.tsx`)
- **Report Header:** 작성일, 작성자, 인쇄 버튼 포함.
- **Sidebar:** 좌측 고정, 현재 섹션 하이라이트.
- **Section Wrapper:** 상단에 굵은 Border와 타이틀/서브타이틀 배치.
- **Data Visualization:**
  - **FeatureCard:** 상단 컬러 바가 있는 카드 (MVP 기능).
  - **Roadmap List:** 타임라인 형태의 리스트.
  - **Table:** 실행 계획(Action Item) 테이블.
