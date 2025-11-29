# Data Schema & Sync Protocol

이 문서는 프로젝트의 데이터 구조와 이를 정의하는 **코드 파일 간의 동기화 프로토콜**을 정의합니다.

## ⚠️ Sync Protocol (개발자 필독)

이 프로젝트는 런타임 검증(Zod)과 생성형 AI 출력 강제(JSON Schema)를 위해 **이중 스키마 정의**를 사용합니다.

| Role | File Path | Technology | Responsibility |
|---|---|---|---|
| **Client & Validation** | `lib/schema.ts` | **Zod** | UI 렌더링 타입(`BusinessPlan`) 생성 및 데이터 검증 |
| **Server & AI Generation** | `app/api/generate/route.ts` | **JSON Object** | Gemini API의 `responseSchema` 설정 (할루시네이션 방지) |

**[ACTION REQUIRED]**
`lib/schema.ts`에 필드를 추가/수정/삭제할 때마다, `app/api/generate/route.ts`의 `geminiSchema` 객체를 수동으로 업데이트해야 합니다.

---

## Data Structure Definition

아래 구조는 `BusinessPlan` 타입의 핵심 구조입니다.

### 1. Insight Integration (`insightIntegration`)
- `coreProblem`: 문제 정의, 이유, 시장 위치.
- `keyDrivers`: 기술, 규제, 고객, 경쟁 요인.
- `opportunityThreat`: 기회 및 위기 요인 리스트.
- `scenarios`: 시나리오별 기회/위기 분석.

### 2. Strategic Positioning (`strategicPositioning`)
- `targetSegment`: 1차/2차 타겟, 시장 규모.
- `painDreamGain`: 고객의 Pain Point, Dream, Gain.
- `competition`: 경쟁 현황 및 위협.
- `differentiation`: 차별화 요소 및 대체 불가성.

### 3. Strategic Goals (`strategicGoals`)
- `objectives`: OKR 목표 및 핵심 결과 리스트.
- `kpiStructure`: 선행/후행 지표.

### 4. Business Model (`businessModel`)
- `valueProposition`: 핵심 가치 제안.
- `revenueModel`: 수익원 구조.
- `costStructure`: 비용 구조.
- `mvpFeatureSet`: Must/Should/Could/Won't Have 기능 정의.

### 5. Strategy Roadmap (`strategyRoadmap`)
- `annualRoadmap`: Q1 ~ Q4 분기별 계획.
- `alternatives`: 시나리오 B, C 대응 전략.

### 6. Execution Blueprint (`executionBlueprint`)
- `actionItems`: 담당자, 기한, 목표가 포함된 태스크 리스트.
- `sprintPlan`: 스프린트 목표 및 백로그.
- `resources`: 자원 및 예산 배분.

### 7. Early Warning System (`earlyWarningSystem`)
- `leadingIndicators`: 트리거 포인트 및 대응 방안.
- `scenarioMonitoring`: 불확실성 변수 모니터링.

### 8. Validation & Pivot (`validationPivot`)
- `experiment`: 가설 검증 실험 설계.
- `resultSummary`: 예상 결과 및 피벗 기준.

### 9. Strategic Operating System (`strategicOperatingSystem`)
- `annualManagement`: 연간 리뷰 포인트.
- `updateRoutine`: 전략 업데이트 주기.
- `organizationalLearning`: 의사결정 및 문서화 문화.