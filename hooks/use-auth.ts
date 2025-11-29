'use client';

import { useEffect, useCallback, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/lib/stores/auth-store';
import type { AuthChangeEvent, Session } from '@supabase/supabase-js';

// 싱글턴 supabase 클라이언트
let supabaseClient: ReturnType<typeof createClient> | null = null;

function getSupabase() {
  if (typeof window === 'undefined') return null;
  if (!supabaseClient) {
    try {
      supabaseClient = createClient();
    } catch {
      return null;
    }
  }
  return supabaseClient;
}

export function useAuth() {
  const store = useAuthStore();
  const initializedRef = useRef(false);
  const supabase = getSupabase();

  // 프로필 및 구독 정보 로드
  const loadUserData = useCallback(async (userId: string) => {
    const client = getSupabase();
    if (!client) return;

    // 프로필 로드
    try {
      const { data: profileData, error: profileError } = await client
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (profileError) {
        console.error('Profile load error:', profileError);
      } else if (profileData) {
        store.setProfile(profileData);
      }
    } catch (error) {
      console.error('Error loading profile (network issue):', error);
      // 네트워크 에러 시 계속 진행
    }

    // 구독 정보 로드
    try {
      const { data: subscriptionData, error: subError } = await client
        .from('subscriptions')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (subError) {
        console.error('Subscription load error:', subError);
      } else if (subscriptionData) {
        store.setSubscription(subscriptionData);
      }
    } catch (error) {
      console.error('Error loading subscription (network issue):', error);
      // 네트워크 에러 시 계속 진행
    }
  }, [store]);

  // 초기화 - 한 번만 실행
  useEffect(() => {
    if (initializedRef.current) return;
    if (typeof window === 'undefined') return;

    const client = getSupabase();

    // supabase가 없으면 초기화 완료로 표시
    if (!client) {
      store.setLoading(false);
      store.setInitialized(true);
      initializedRef.current = true;
      return;
    }

    const initAuth = async () => {
      try {
        const { data: { session }, error } = await client.auth.getSession();

        if (error) {
          console.error('Get session error:', error);
        } else if (session) {
          store.setSession(session);
          store.setUser(session.user);
          // loadUserData 실패해도 계속 진행
          try {
            await loadUserData(session.user.id);
          } catch (loadError) {
            console.error('loadUserData failed:', loadError);
          }
        }
      } catch (error) {
        // 네트워크 에러 등 - 로그인 없이 계속 진행
        console.error('Auth init error (will continue as guest):', error);
      } finally {
        store.setLoading(false);
        store.setInitialized(true);
        initializedRef.current = true;
      }
    };

    initAuth();

    // Auth 상태 변경 리스너
    const { data: { subscription: authSubscription } } = client.auth.onAuthStateChange(
      async (event: AuthChangeEvent, session: Session | null) => {
        // 초기화 중에는 무시 (initAuth에서 처리)
        if (!initializedRef.current) return;

        try {
          store.setSession(session);
          store.setUser(session?.user ?? null);

          if (session?.user) {
            await loadUserData(session.user.id);
          } else {
            store.setProfile(null);
            store.setSubscription(null);
          }
        } catch (error) {
          console.error('Auth state change error:', error);
        } finally {
          store.setLoading(false);
        }
      }
    );

    return () => {
      authSubscription.unsubscribe();
    };
  }, [loadUserData, store]);

  // 로그인
  const signIn = useCallback(async (email: string, password: string) => {
    const client = getSupabase();
    if (!client) throw new Error('Supabase client not initialized');

    store.setLoading(true);
    try {
      const { data, error } = await client.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      // 로그인 성공 시 사용자 데이터 로드
      if (data.user) {
        store.setUser(data.user);
        store.setSession(data.session);
        await loadUserData(data.user.id);
      }

      return data;
    } finally {
      store.setLoading(false);
    }
  }, [loadUserData, store]);

  // 회원가입
  const signUp = useCallback(async (email: string, password: string, fullName?: string) => {
    const client = getSupabase();
    if (!client) throw new Error('Supabase client not initialized');

    store.setLoading(true);
    try {
      const { data, error } = await client.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      });

      if (error) throw error;
      return data;
    } finally {
      store.setLoading(false);
    }
  }, [store]);

  // 로그아웃
  const signOut = useCallback(async () => {
    const client = getSupabase();

    store.setLoading(true);
    try {
      if (client) {
        // 네트워크 에러가 발생해도 로컬 상태는 정리
        try {
          await client.auth.signOut();
        } catch (error) {
          console.warn('SignOut request failed, clearing local state:', error);
        }
      }
      // 항상 로컬 상태 초기화
      store.reset();
    } finally {
      store.setLoading(false);
    }
  }, [store]);

  // Google 로그인
  const signInWithGoogle = useCallback(async () => {
    const client = getSupabase();
    if (!client) throw new Error('Supabase client not initialized');

    const { data, error } = await client.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) throw error;
    return data;
  }, []);

  // 사용량 체크
  const canAnalyze = useCallback(() => {
    if (!store.subscription) return true; // 비로그인 사용자는 허용
    return store.subscription.monthly_analysis_used < store.subscription.monthly_analysis_limit;
  }, [store.subscription]);

  const getRemainingAnalysis = useCallback(() => {
    if (!store.subscription) return 3; // 비로그인 기본값
    return store.subscription.monthly_analysis_limit - store.subscription.monthly_analysis_used;
  }, [store.subscription]);

  const refreshUserData = useCallback(() => {
    if (store.user) {
      return loadUserData(store.user.id);
    }
  }, [store.user, loadUserData]);

  return {
    user: store.user,
    session: store.session,
    profile: store.profile,
    subscription: store.subscription,
    isLoading: store.isLoading,
    isInitialized: store.isInitialized,
    isAuthenticated: !!store.user,
    signIn,
    signUp,
    signOut,
    signInWithGoogle,
    canAnalyze,
    getRemainingAnalysis,
    refreshUserData,
  };
}
