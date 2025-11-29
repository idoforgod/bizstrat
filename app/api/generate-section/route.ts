import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI, Schema, Type } from "@google/genai";
import { STRATEGY_SECTIONS } from '@/lib/sections';

export const maxDuration = 60;
export const runtime = 'nodejs';

const sectionSchemas: Record<string, Schema> = {
  insightIntegration: {
    type: Type.OBJECT,
    properties: {
      coreProblem: {
        type: Type.OBJECT,
        properties: {
          problem: { type: Type.STRING },
          reason: { type: Type.STRING },
          marketPosition: { type: Type.STRING },
        },
      },
      keyDrivers: {
        type: Type.OBJECT,
        properties: {
          technology: { type: Type.STRING },
          regulation: { type: Type.STRING },
          customerChange: { type: Type.STRING },
          competitionStructure: { type: Type.STRING },
        },
      },
      opportunityThreat: {
        type: Type.OBJECT,
        properties: {
          leveragePoints: { type: Type.ARRAY, items: { type: Type.STRING } },
          vulnerabilityPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
      },
      scenarios: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            opportunity: { type: Type.STRING },
            threat: { type: Type.STRING },
          },
        },
      },
    },
  },
  strategicPositioning: {
    type: Type.OBJECT,
    properties: {
      targetSegment: {
        type: Type.OBJECT,
        properties: {
          primary: { type: Type.STRING },
          secondary: { type: Type.STRING },
          marketSize: { type: Type.STRING },
        },
      },
      painDreamGain: {
        type: Type.OBJECT,
        properties: {
          pain: { type: Type.STRING },
          dream: { type: Type.STRING },
          gain: { type: Type.STRING },
        },
      },
      competition: {
        type: Type.OBJECT,
        properties: {
          direct: { type: Type.STRING },
          indirect: { type: Type.STRING },
          threats: { type: Type.STRING },
        },
      },
      differentiation: {
        type: Type.OBJECT,
        properties: {
          valueProposition: { type: Type.STRING },
          irreplaceableFactor: { type: Type.STRING },
          flexibility: { type: Type.STRING },
        },
      },
    },
  },
  strategicGoals: {
    type: Type.OBJECT,
    properties: {
      objectives: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            objective: { type: Type.STRING },
            keyResults: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
        },
      },
      kpiStructure: {
        type: Type.OBJECT,
        properties: {
          leadingIndicator: { type: Type.STRING },
          laggingIndicator: { type: Type.STRING },
          monitoringCycle: { type: Type.STRING },
        },
      },
    },
  },
  businessModel: {
    type: Type.OBJECT,
    properties: {
      valueProposition: {
        type: Type.OBJECT,
        properties: {
          coreValue: { type: Type.STRING },
          differentiation: { type: Type.STRING },
          validationStage: { type: Type.STRING },
        },
      },
      revenueModel: {
        type: Type.OBJECT,
        properties: {
          primarySource: { type: Type.STRING },
          secondarySource: { type: Type.STRING },
          expansionOption: { type: Type.STRING },
        },
      },
      costStructure: {
        type: Type.OBJECT,
        properties: {
          fixedCost: { type: Type.STRING },
          variableCost: { type: Type.STRING },
          expansionImpact: { type: Type.STRING },
        },
      },
      mvpFeatureSet: {
        type: Type.OBJECT,
        properties: {
          mustHave: { type: Type.ARRAY, items: { type: Type.STRING } },
          shouldHave: { type: Type.ARRAY, items: { type: Type.STRING } },
          couldHave: { type: Type.ARRAY, items: { type: Type.STRING } },
          wontHave: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
      },
    },
  },
  strategyRoadmap: {
    type: Type.OBJECT,
    properties: {
      annualRoadmap: {
        type: Type.OBJECT,
        properties: {
          q1: { type: Type.ARRAY, items: { type: Type.STRING } },
          q2: { type: Type.ARRAY, items: { type: Type.STRING } },
          q3: { type: Type.ARRAY, items: { type: Type.STRING } },
          q4: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
      },
      alternatives: {
        type: Type.OBJECT,
        properties: {
          scenarioB: { type: Type.STRING },
          scenarioC: { type: Type.STRING },
        },
      },
    },
  },
  executionBlueprint: {
    type: Type.OBJECT,
    properties: {
      actionItems: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            task: { type: Type.STRING },
            owner: { type: Type.STRING },
            deadline: { type: Type.STRING },
            goal: { type: Type.STRING },
            status: { type: Type.STRING },
          },
        },
      },
      sprintPlan: {
        type: Type.OBJECT,
        properties: {
          sprintGoal: { type: Type.STRING },
          backlog: { type: Type.ARRAY, items: { type: Type.STRING } },
          risks: { type: Type.STRING },
        },
      },
      resources: {
        type: Type.OBJECT,
        properties: {
          essentialResources: { type: Type.STRING },
          budgetAllocation: { type: Type.STRING },
          riskResponse: { type: Type.STRING },
        },
      },
    },
  },
  earlyWarningSystem: {
    type: Type.OBJECT,
    properties: {
      leadingIndicators: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            baseline: { type: Type.STRING },
            upperTrigger: { type: Type.STRING },
            lowerTrigger: { type: Type.STRING },
            response: { type: Type.STRING },
          },
        },
      },
      scenarioMonitoring: {
        type: Type.OBJECT,
        properties: {
          uncertainty1: { type: Type.STRING },
          uncertainty2: { type: Type.STRING },
          bigSignals: { type: Type.STRING },
        },
      },
    },
  },
  validationPivot: {
    type: Type.OBJECT,
    properties: {
      experiment: {
        type: Type.OBJECT,
        properties: {
          goal: { type: Type.STRING },
          hypothesis: { type: Type.STRING },
          metric: { type: Type.STRING },
          expectedLearning: { type: Type.STRING },
        },
      },
      resultSummary: {
        type: Type.OBJECT,
        properties: {
          expectedVsActual: { type: Type.STRING },
          decision: { type: Type.STRING },
          pivotScenario: { type: Type.STRING },
        },
      },
    },
  },
  strategicOperatingSystem: {
    type: Type.OBJECT,
    properties: {
      annualManagement: {
        type: Type.OBJECT,
        properties: {
          reviewPoint: { type: Type.STRING },
          checklist: { type: Type.STRING },
        },
      },
      updateRoutine: {
        type: Type.OBJECT,
        properties: {
          cycle: { type: Type.STRING },
          collectionMethod: { type: Type.STRING },
        },
      },
      organizationalLearning: {
        type: Type.OBJECT,
        properties: {
          documentation: { type: Type.STRING },
          feedbackCulture: { type: Type.STRING },
          decisionFlow: { type: Type.STRING },
        },
      },
    },
  },
};

export async function POST(req: NextRequest) {
  let sectionId = '';
  let phase = 'initial';

  try {
    const body = await req.json();
    sectionId = body.sectionId || '';
    phase = body.phase || 'initial';

    const {
      inputData,
      mimeType,
      additionalPrompt,
      previousResult,
      draftResult, // ToT/Self-Refine 단계에서 사용
      // 인라인 편집용 파라미터
      selectedText,
      editInstruction,
    } = body;

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: "API Key is missing." }, { status: 500 });
    }

    const section = STRATEGY_SECTIONS.find(s => s.id === sectionId);
    if (!section) {
      return NextResponse.json({ error: "Invalid section ID." }, { status: 400 });
    }

    const schema = sectionSchemas[sectionId];
    if (!schema) {
      return NextResponse.json({ error: "Schema not found for section." }, { status: 400 });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    let systemInstruction = '';

    // Phase별 프롬프트 생성
    if (phase === 'inline_edit') {
      // 인라인 편집 단계
      systemInstruction = `
당신은 세계적인 비즈니스 전략 컨설턴트 AI입니다.
현재 작업: [${section.step}단계] ${section.title} - 부분 수정

[현재 전체 문서]
${JSON.stringify(previousResult, null, 2)}

[사용자가 선택한 텍스트]
"${selectedText}"

[사용자 수정 지시]
${editInstruction}

[수정 규칙]
1. 사용자가 선택한 텍스트 부분만 수정하세요.
2. 선택하지 않은 다른 모든 내용은 반드시 그대로 유지하세요.
3. 선택한 텍스트를 사용자의 지시에 따라 수정하거나 내용을 덧붙이세요.
4. 전체 문서 구조는 그대로 유지하면서 해당 부분만 변경하세요.
5. 수정된 내용이 문맥에 자연스럽게 연결되도록 하세요.

전체 문서를 반환하되, 선택된 부분만 수정된 상태로 출력하세요.

응답은 반드시 제공된 JSON 스키마 형식에 맞게 한국어로 작성하세요.
`;
    } else if (phase === 'tot_verify') {
      // Tree of Thoughts 검증 단계
      systemInstruction = `
당신은 세계적인 비즈니스 전략 컨설턴트 AI입니다.
현재 작업: [${section.step}단계] ${section.title} - ToT(Tree of Thoughts) 검증

[초안 분석 결과]
${JSON.stringify(draftResult, null, 2)}

[Tree of Thoughts 검증 지시]
위의 초안을 3가지 다른 관점에서 검토하고 개선하세요:

관점 1 - 논리적 일관성:
- 각 항목이 논리적으로 연결되어 있는가?
- 원본 비즈니스 자료와 일관성이 있는가?
- 모순되는 내용은 없는가?

관점 2 - 실행 가능성:
- 제시된 전략이 현실적으로 실행 가능한가?
- 구체적인 행동으로 연결될 수 있는가?
- 비즈니스 목표와 연결되는가?

관점 3 - 완전성:
- 빠진 중요한 요소는 없는가?
- 원본 자료를 충분히 반영했는가?
- 더 추가해야 할 내용이 있는가?

3가지 관점을 종합하여 초안을 개선한 결과를 출력하세요.

응답은 반드시 제공된 JSON 스키마 형식에 맞게 한국어로 작성하세요.
`;
    } else if (phase === 'self_refine') {
      // Self-Refine 검증 단계
      systemInstruction = `
당신은 세계적인 비즈니스 전략 컨설턴트 AI입니다.
현재 작업: [${section.step}단계] ${section.title} - Self-Refine 최종 검증

[ToT 검증 완료 결과]
${JSON.stringify(draftResult, null, 2)}

[Self-Refine 최종 검증 지시]
당신이 작성한 위 결과물을 스스로 비평하고 개선하세요:

1. 자기 비평 (Self-Critique):
   - 이 결과물의 약점은 무엇인가?
   - 원본 비즈니스 자료와 일관성이 있는가?
   - 어떤 부분이 모호하거나 불명확한가?
   - 전문가가 본다면 어떤 피드백을 줄 것인가?

2. 개선 (Refinement):
   - 비평을 바탕으로 약점을 보완하세요
   - 모호한 표현을 구체화하세요
   - 원본 자료의 핵심 내용을 더 반영하세요
   - 전문성과 실용성을 높이세요

3. 최종 검토:
   - 비즈니스 의사결정에 바로 활용 가능한 수준인가?
   - 완성도 있는 전략 문서인가?
   - 실행 가능한 인사이트를 제공하는가?

최종 개선된 결과를 출력하세요.

응답은 반드시 제공된 JSON 스키마 형식에 맞게 한국어로 작성하세요.
`;
    } else {
      // Initial 단계 또는 수정 모드
      let mergeInstruction = '';
      let isRevision = false;

      if (previousResult && additionalPrompt) {
        isRevision = true;
        mergeInstruction = `

##############################################
# 중요: 이것은 수정 작업입니다 (새로 작성하지 마세요!)
##############################################

[기존 출력물 - 반드시 이 내용을 기반으로 수정하세요]
${JSON.stringify(previousResult, null, 2)}

[사용자 수정 요청]
${additionalPrompt}

[수정 규칙]
1. 기존 출력물의 전체 구조와 대부분의 내용을 그대로 유지하세요.
2. 사용자가 요청한 부분만 정확히 수정하세요.
3. 요청하지 않은 부분은 절대 변경하지 마세요.
4. 기존 내용을 삭제하지 말고, 필요한 경우 추가하거나 일부만 수정하세요.
5. 기존 문장의 표현이나 단어를 불필요하게 바꾸지 마세요.
`;
      } else if (additionalPrompt) {
        mergeInstruction = `

--- 사용자 추가 요청 ---
${additionalPrompt}

위의 추가 요청을 반영하여 분석하세요.
`;
      }

      systemInstruction = isRevision ? `
당신은 세계적인 비즈니스 전략 컨설턴트 AI입니다.
현재 작업: [${section.step}단계] ${section.title} (${section.subtitle}) - 수정 모드

${mergeInstruction}

응답은 반드시 제공된 JSON 스키마 형식에 맞게 한국어로 작성하세요.
기존 내용을 최대한 보존하면서 요청된 부분만 수정하세요.
` : `
당신은 세계적인 비즈니스 전략 컨설턴트 AI입니다.
현재 작업: [${section.step}단계] ${section.title} (${section.subtitle})

[원본 비즈니스 자료를 기반으로 분석을 수행합니다]

작업 지시: ${section.prompt}
${mergeInstruction}

[출력 지침]
1. 응답은 반드시 제공된 JSON 스키마 형식에 맞게 한국어로 작성하세요.
2. 구체적이고 실행 가능한 내용으로 작성하세요.
3. 원본 비즈니스 자료의 핵심 내용을 반영하세요.
`;
    }

    const parts: { text?: string; inlineData?: { mimeType: string; data: string } }[] = [
      { text: systemInstruction }
    ];

    if (mimeType === 'application/pdf') {
      parts.push({
        inlineData: {
          mimeType: 'application/pdf',
          data: inputData
        }
      });
    } else if (inputData) {
      parts.push({
        text: `\n\n--- 비즈니스 자료 ---\n${inputData}`
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    });

    if (!response.text) {
      throw new Error("No response generated");
    }

    const parsedData = JSON.parse(response.text);
    return NextResponse.json({
      sectionId,
      content: parsedData,
      generatedAt: new Date().toISOString(),
    });

  } catch (error: unknown) {
    console.error("=== API Error Details ===");
    console.error("Section ID:", sectionId);
    console.error("Phase:", phase);
    console.error("Error:", error);

    let message = 'Unknown error';
    let statusCode = 500;

    if (error instanceof Error) {
      message = error.message;

      // Gemini API 에러 처리
      if (message.includes('RESOURCE_EXHAUSTED') || message.includes('quota')) {
        message = 'API 요청 한도를 초과했습니다. 잠시 후 다시 시도해주세요.';
        statusCode = 429;
      } else if (message.includes('INVALID_ARGUMENT') || message.includes('token')) {
        message = '입력 데이터가 너무 큽니다. 비즈니스 자료를 줄여주세요.';
        statusCode = 400;
      } else if (message.includes('PERMISSION_DENIED')) {
        message = 'API 키가 유효하지 않습니다.';
        statusCode = 403;
      }
    }

    return NextResponse.json({ error: message }, { status: statusCode });
  }
}
