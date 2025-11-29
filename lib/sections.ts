export const STRATEGY_SECTIONS = [
  {
    id: 'insightIntegration',
    step: 1,
    title: '인사이트 통합',
    subtitle: 'Insight Integration',
    description: '핵심 문제 정의, 시장 기회/위협 요인, 시나리오 분석',
    prompt: '비즈니스 자료를 분석하여 핵심 문제를 정의하고, 기술/규제/고객/경쟁 요인을 파악하며, 시장 기회와 위협 요인을 도출하세요.',
  },
  {
    id: 'strategicPositioning',
    step: 2,
    title: '전략적 포지셔닝',
    subtitle: 'Strategic Positioning',
    description: '타겟 세그먼트, Pain-Dream-Gain, 경쟁 분석, 차별화 전략',
    prompt: '1차/2차 타겟 고객을 정의하고, 고객의 Pain Point, Dream, Gain을 분석하며, 경쟁 현황과 차별화 요소를 도출하세요.',
  },
  {
    id: 'strategicGoals',
    step: 3,
    title: '전략 목표 (OKR)',
    subtitle: 'Objectives & Key Results',
    description: 'OKR 목표 설정, KPI 구조, 모니터링 주기',
    prompt: '핵심 목표(Objectives)와 핵심 결과(Key Results)를 설정하고, 선행/후행 지표와 모니터링 주기를 정의하세요.',
  },
  {
    id: 'businessModel',
    step: 4,
    title: '비즈니스 모델',
    subtitle: 'Business Model',
    description: '가치 제안, 수익 모델, 비용 구조, MVP 기능',
    prompt: '핵심 가치 제안을 정의하고, 수익원과 비용 구조를 설계하며, MVP의 Must/Should/Could/Won\'t Have 기능을 분류하세요.',
  },
  {
    id: 'strategyRoadmap',
    step: 5,
    title: '전략 로드맵',
    subtitle: 'Strategy Roadmap',
    description: '분기별 계획 (Q1~Q4), 대안 시나리오',
    prompt: 'Q1부터 Q4까지의 분기별 실행 계획을 수립하고, 시나리오 B, C에 대한 대응 전략을 제시하세요.',
  },
  {
    id: 'executionBlueprint',
    step: 6,
    title: '실행 전략',
    subtitle: 'Execution Blueprint',
    description: '액션 아이템, 스프린트 계획, 자원 배분',
    prompt: '구체적인 태스크(담당자, 기한, 목표)를 정의하고, 스프린트 목표와 백로그, 필요 자원과 예산 배분을 계획하세요.',
  },
  {
    id: 'earlyWarningSystem',
    step: 7,
    title: '조기경보 시스템',
    subtitle: 'Early Warning System',
    description: '선행 지표, 트리거 포인트, 대응 방안',
    prompt: '핵심 선행 지표와 기준선, 위험/기회 트리거 포인트, 각 상황별 대응 방안을 설계하세요.',
  },
  {
    id: 'validationPivot',
    step: 8,
    title: '검증 & 피벗',
    subtitle: 'Validation & Pivot',
    description: '가설 검증 실험, 성공 기준, 피벗 시나리오',
    prompt: '핵심 가설과 검증 실험을 설계하고, 성공/실패 기준 지표와 피벗 시나리오를 정의하세요.',
  },
  {
    id: 'strategicOperatingSystem',
    step: 9,
    title: '운영 체계',
    subtitle: 'Strategic Operating System',
    description: '연간 리뷰, 업데이트 루틴, 조직 학습',
    prompt: '연간 전략 리뷰 포인트, 정기 업데이트 주기, 의사결정 및 문서화 문화를 정립하세요.',
  },
] as const;

export type SectionId = typeof STRATEGY_SECTIONS[number]['id'];

export interface SectionResult {
  content: Record<string, unknown>;
  generatedAt: string;
}

export interface SectionState {
  isLoading: boolean;
  result: SectionResult | null;
  error: string | null;
}
