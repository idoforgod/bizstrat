# Debugging Guide

## 1. Gemini API Issues
- **Safety Block:** API가 500 에러를 반환하며 `finishReason: SAFETY`인 경우, `safetySettings`를 `BLOCK_NONE`으로 설정하십시오.
- **Timeout:** 분석 시간이 30초를 초과할 경우 Vercel 무료 플랜(10초 제한)에서 타임아웃이 발생할 수 있습니다. `maxDuration` 설정이 필요합니다.

## 2. Rendering Issues
- **Hydration Error:** 날짜(`new Date()`) 등을 렌더링할 때 서버/클라이언트 시간이 다르면 발생합니다. `useEffect`에서 처리하거나 `suppressHydrationWarning`을 사용하십시오.
- **White Screen:** 데이터 필드가 누락된 경우 발생합니다. Optional Chaining(`?.`)과 Default Value(`|| []`) 처리가 되어있는지 확인하십시오.
