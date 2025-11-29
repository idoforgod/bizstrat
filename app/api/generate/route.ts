import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI, Schema, Type } from "@google/genai";

export const maxDuration = 60;
export const runtime = 'nodejs';

// Reconstruct schema manually for the SDK (Schema object type) to match Zod
// Note: We use the manual schema definition here because the SDK expects its own Type enum.
// In a production app, we might write a utility to convert Zod to this schema automatically.
const geminiSchema: Schema = {
  type: Type.OBJECT,
  properties: {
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
  },
};

export async function POST(req: NextRequest) {
  try {
    const { inputData, mimeType } = await req.json();

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: "API Key is missing." }, { status: 500 });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    const systemInstruction = `
      You are a world-class Business Strategy Consultant AI. 
      Analyze the provided business research data and generate a comprehensive, actionable Business Strategy Execution Plan.
      Return the response in pure JSON format matching the schema provided.
      Language: Korean.
    `;

    const parts: any[] = [
      { text: systemInstruction }
    ];

    if (mimeType === 'application/pdf') {
      parts.push({
        inlineData: {
          mimeType: 'application/pdf',
          data: inputData
        }
      });
    } else {
      parts.push({
        text: `\n\n--- Context Data ---\n${inputData}`
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: geminiSchema,
      },
    });

    if (!response.text) {
      throw new Error("No response generated");
    }

    const parsedData = JSON.parse(response.text);
    return NextResponse.json(parsedData);

  } catch (error: any) {
    console.error("API Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}