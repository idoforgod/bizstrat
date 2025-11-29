# AI Logic & Implementation

## 1. Gemini API Integration (`app/api/generate/route.ts`)
- **Model:** `gemini-2.5-flash`
- **Method:** `generateContent`

## 2. Prompt Strategy
### System Instruction
AI에게 명확한 페르소나와 작업 지시를 내립니다.
> "You are a world-class Business Strategy Consultant AI... Return the response in pure JSON format matching the schema provided."

### Multimodal Input
- **PDF:** `inlineData` 형식을 사용하여 Base64 인코딩된 데이터를 전송합니다.
- **Text:** 프롬프트 텍스트에 내용을 직접 포함합니다.

## 3. JSON Enforcement
- **Response Schema:** `geminiSchema` 객체를 API 호출 시 `config.responseSchema`에 전달하여, 모델이 환각(Hallucination) 없이 정확한 키 값을 가진 JSON을 뱉어내도록 강제합니다.
- **Zod Schema:** 클라이언트 측(`lib/schema.ts`)에서 사용하는 Zod 타입과 API의 Schema 구조가 일치해야 합니다.
