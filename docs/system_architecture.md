# System Architecture

## 1. Directory Structure
```
/
├── app/
│   ├── api/generate/route.ts  # [Server] Gemini API Gateway
│   ├── globals.css            # [Global] Tailwind Styles
│   ├── layout.tsx             # [Root] Providers & Font
│   └── page.tsx               # [Page] Input Form & Logic
├── components/
│   ├── report-view.tsx        # [Client] Result Dashboard
│   └── providers.tsx          # [Client] QueryClientProvider
├── lib/
│   ├── schema.ts              # [Shared] Zod Definitions (SSOT)
│   └── utils.ts               # [Shared] Helper Functions
└── docs/                      # Documentation
```

## 2. Data Flow
1.  **Input:** User uploads PDF/Text in `page.tsx`.
2.  **Client Logic:** `FileReader` converts file to Base64.
3.  **API Call:** `React Query` triggers POST `/api/generate`.
4.  **Server Logic (`route.ts`):**
    - Receives `{ inputData, mimeType }`.
    - Initializes `GoogleGenAI` with API Key.
    - Constructs Multimodal Prompt (Text + Inline Data).
    - Enforces Output Schema (`responseSchema`).
5.  **AI Response:** Returns structured JSON.
6.  **Rendering:** `page.tsx` receives JSON -> passes to `report-view.tsx` -> renders UI.

## 3. Security
- **API Key:** Stored in server-side environment variables. Never exposed to client.
- **Validation:** Zod schema validates data integrity before rendering.
