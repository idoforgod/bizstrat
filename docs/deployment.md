# Deployment Guide

## 1. Environment Variables
배포 시 다음 환경 변수를 반드시 설정해야 합니다.
- **`API_KEY`**: Google AI Studio에서 발급받은 Gemini API Key.

## 2. Vercel Deployment Configuration
Vercel에 배포할 경우, AI 분석 시간이 길어질 수 있으므로 타임아웃 설정을 확인해야 합니다.

### Serverless Function Timeout
Gemini가 긴 문서를 분석할 때 10초 이상 소요될 수 있습니다. Vercel Hobby 플랜은 최대 10초, Pro 플랜은 최대 300초까지 설정 가능합니다.

`app/api/generate/route.ts` 파일에 다음 설정을 추가하십시오 (Pro 플랜 권장):
```typescript
export const maxDuration = 60; // 60 seconds
```

## 3. Build Setup
- **Command:** `npm run build` (runs `next build`)
- **Output Directory:** `.next`

## 4. Production Check
- 배포 후 `API_KEY`가 올바르게 로드되었는지 확인하십시오.
- 프로덕션 환경에서 인쇄 기능(`window.print`) 스타일이 깨지지 않는지 확인하십시오.
