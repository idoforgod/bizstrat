'use client';

import { createBrowserClient } from '@supabase/ssr';

let client: ReturnType<typeof createBrowserClient> | null = null;

export function createClient() {
  // 환경변수가 없는 경우 (빌드 시) null 반환하지 않고 더미 클라이언트 사용
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // 브라우저 환경이 아니거나 환경변수가 없으면 빈 값으로 처리
  if (!supabaseUrl || !supabaseAnonKey) {
    // 서버 빌드 시에만 더미 URL 사용 (실제 요청은 하지 않음)
    if (typeof window === 'undefined') {
      return createBrowserClient(
        'https://placeholder.supabase.co',
        'placeholder-anon-key'
      );
    }
    throw new Error('Supabase environment variables are required');
  }

  // 싱글턴 패턴으로 클라이언트 재사용
  if (!client) {
    client = createBrowserClient(supabaseUrl, supabaseAnonKey);
  }

  return client;
}
