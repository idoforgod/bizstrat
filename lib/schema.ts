import { z } from "zod";

// 1. Insight Integration
export const InsightIntegrationSchema = z.object({
  coreProblem: z.object({
    problem: z.string().describe("해결하려는 핵심 문제"),
    reason: z.string().describe("이 문제가 중요한 이유"),
    marketPosition: z.string().describe("산업 내 위치"),
  }),
  keyDrivers: z.object({
    technology: z.string(),
    regulation: z.string(),
    customerChange: z.string(),
    competitionStructure: z.string(),
  }),
  opportunityThreat: z.object({
    leveragePoints: z.array(z.string()),
    vulnerabilityPoints: z.array(z.string()),
  }),
  scenarios: z.array(
    z.object({
      name: z.string(),
      opportunity: z.string(),
      threat: z.string(),
    })
  ),
});

// 2. Strategic Positioning
export const StrategicPositioningSchema = z.object({
  targetSegment: z.object({
    primary: z.string(),
    secondary: z.string(),
    marketSize: z.string(),
  }),
  painDreamGain: z.object({
    pain: z.string(),
    dream: z.string(),
    gain: z.string(),
  }),
  competition: z.object({
    direct: z.string(),
    indirect: z.string(),
    threats: z.string(),
  }),
  differentiation: z.object({
    valueProposition: z.string(),
    irreplaceableFactor: z.string(),
    flexibility: z.string(),
  }),
});

// 3. OKR
export const StrategicGoalsSchema = z.object({
  objectives: z.array(
    z.object({
      objective: z.string(),
      keyResults: z.array(z.string()),
    })
  ),
  kpiStructure: z.object({
    leadingIndicator: z.string(),
    laggingIndicator: z.string(),
    monitoringCycle: z.string(),
  }),
});

// 4. Business Model
export const BusinessModelSchema = z.object({
  valueProposition: z.object({
    coreValue: z.string(),
    differentiation: z.string(),
    validationStage: z.string(),
  }),
  revenueModel: z.object({
    primarySource: z.string(),
    secondarySource: z.string(),
    expansionOption: z.string(),
  }),
  costStructure: z.object({
    fixedCost: z.string(),
    variableCost: z.string(),
    expansionImpact: z.string(),
  }),
  mvpFeatureSet: z.object({
    mustHave: z.array(z.string()),
    shouldHave: z.array(z.string()),
    couldHave: z.array(z.string()),
    wontHave: z.array(z.string()),
  }),
});

// 5. Strategy Roadmap
export const StrategyRoadmapSchema = z.object({
  annualRoadmap: z.object({
    q1: z.array(z.string()),
    q2: z.array(z.string()),
    q3: z.array(z.string()),
    q4: z.array(z.string()),
  }),
  alternatives: z.object({
    scenarioB: z.string(),
    scenarioC: z.string(),
  }),
});

// 6. Execution Blueprint
export const ExecutionBlueprintSchema = z.object({
  actionItems: z.array(
    z.object({
      task: z.string(),
      owner: z.string(),
      deadline: z.string(),
      goal: z.string(),
      status: z.string(),
    })
  ),
  sprintPlan: z.object({
    sprintGoal: z.string(),
    backlog: z.array(z.string()),
    risks: z.string(),
  }),
  resources: z.object({
    essentialResources: z.string(),
    budgetAllocation: z.string(),
    riskResponse: z.string(),
  }),
});

// 7. Early Warning System
export const EarlyWarningSystemSchema = z.object({
  leadingIndicators: z.array(
    z.object({
      name: z.string(),
      baseline: z.string(),
      upperTrigger: z.string(),
      lowerTrigger: z.string(),
      response: z.string(),
    })
  ),
  scenarioMonitoring: z.object({
    uncertainty1: z.string(),
    uncertainty2: z.string(),
    bigSignals: z.string(),
  }),
});

// 8. Validation & Pivot
export const ValidationPivotSchema = z.object({
  experiment: z.object({
    goal: z.string(),
    hypothesis: z.string(),
    metric: z.string(),
    expectedLearning: z.string(),
  }),
  resultSummary: z.object({
    expectedVsActual: z.string(),
    decision: z.string(),
    pivotScenario: z.string(),
  }),
});

// 9. Strategic Operating System
export const StrategicOperatingSystemSchema = z.object({
  annualManagement: z.object({
    reviewPoint: z.string(),
    checklist: z.string(),
  }),
  updateRoutine: z.object({
    cycle: z.string(),
    collectionMethod: z.string(),
  }),
  organizationalLearning: z.object({
    documentation: z.string(),
    feedbackCulture: z.string(),
    decisionFlow: z.string(),
  }),
});

// Main Schema
export const BusinessPlanSchema = z.object({
  insightIntegration: InsightIntegrationSchema,
  strategicPositioning: StrategicPositioningSchema,
  strategicGoals: StrategicGoalsSchema,
  businessModel: BusinessModelSchema,
  strategyRoadmap: StrategyRoadmapSchema,
  executionBlueprint: ExecutionBlueprintSchema,
  earlyWarningSystem: EarlyWarningSystemSchema,
  validationPivot: ValidationPivotSchema,
  strategicOperatingSystem: StrategicOperatingSystemSchema,
});

export type BusinessPlan = z.infer<typeof BusinessPlanSchema>;
