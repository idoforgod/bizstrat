'use client';

import { useCallback, useMemo } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from './use-auth';

export interface Strategy {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  input_type: string;
  input_data: string | null;
  section_results: Record<string, unknown>;
  completed_steps: number[];
  current_step: number;
  is_completed: boolean;
  created_at: string;
  updated_at: string;
}

export function useStrategies() {
  // 클라이언트 사이드에서만 supabase 클라이언트 생성
  const supabase = useMemo(() => {
    if (typeof window === 'undefined') return null;
    return createClient();
  }, []);

  const { user, subscription, refreshUserData } = useAuth();

  // 전략 목록 조회
  const getStrategies = useCallback(async (): Promise<Strategy[]> => {
    if (!user || !supabase) return [];

    const { data, error } = await supabase
      .from('strategies')
      .select('*')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false });

    if (error) {
      console.error('Error fetching strategies:', error);
      return [];
    }

    return data || [];
  }, [supabase, user]);

  // 단일 전략 조회
  const getStrategy = useCallback(async (id: string): Promise<Strategy | null> => {
    if (!user || !supabase) return null;

    const { data, error } = await supabase
      .from('strategies')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id)
      .single();

    if (error) {
      console.error('Error fetching strategy:', error);
      return null;
    }

    return data;
  }, [supabase, user]);

  // 새 전략 생성
  const createStrategy = useCallback(async (
    title: string,
    inputType: string,
    inputData: string
  ): Promise<Strategy | null> => {
    if (!user || !supabase) return null;

    // 사용량 체크
    if (subscription) {
      if (subscription.monthly_analysis_used >= subscription.monthly_analysis_limit) {
        throw new Error('월간 분석 한도를 초과했습니다. 플랜을 업그레이드하세요.');
      }
    }

    const { data, error } = await supabase
      .from('strategies')
      .insert({
        user_id: user.id,
        title,
        input_type: inputType,
        input_data: inputData,
        section_results: {},
        completed_steps: [],
        current_step: 1,
        is_completed: false,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating strategy:', error);
      throw new Error(`전략 생성 실패: ${error.message || error.code || JSON.stringify(error)}`);
    }

    // 전략 생성 시에는 사용량 증가하지 않음
    // 첫 번째 AI 분석 실행 시 증가 (generateSection에서 처리)

    return data;
  }, [supabase, user, subscription]);

  // 전략 업데이트
  const updateStrategy = useCallback(async (
    id: string,
    updates: Partial<Pick<Strategy, 'title' | 'description' | 'section_results' | 'completed_steps' | 'current_step' | 'is_completed'>>
  ): Promise<Strategy | null> => {
    if (!user || !supabase) return null;

    const { data, error } = await supabase
      .from('strategies')
      .update(updates)
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error) {
      console.error('Error updating strategy:', error);
      throw error;
    }

    return data;
  }, [supabase, user]);

  // 전략 삭제
  const deleteStrategy = useCallback(async (id: string): Promise<boolean> => {
    if (!user || !supabase) return false;

    const { error } = await supabase
      .from('strategies')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) {
      console.error('Error deleting strategy:', error);
      return false;
    }

    return true;
  }, [supabase, user]);

  // 사용량 증가 (첫 번째 AI 분석 시 호출)
  const incrementUsage = useCallback(async () => {
    if (!user || !supabase) {
      console.log('incrementUsage: user or supabase not available');
      return false;
    }

    try {
      console.log('incrementUsage: calling RPC for user', user.id);
      const { error } = await supabase.rpc('increment_analysis_usage', { p_user_id: user.id });
      if (error) {
        console.error('incrementUsage RPC error:', error);
        // RPC 함수가 없어도 분석은 계속 진행
        return false;
      }
      console.log('incrementUsage: success');
      return true;
    } catch (error) {
      console.error('incrementUsage exception:', error);
      // 에러가 발생해도 분석은 계속 진행
      return false;
    }
  }, [supabase, user]);

  // 자동 저장
  const autoSave = useCallback(async (
    strategyId: string,
    sectionResults: Record<string, unknown>,
    completedSteps: number[],
    currentStep: number,
    title?: string
  ) => {
    if (!user || !strategyId || !supabase) return;

    try {
      const updateData: Record<string, unknown> = {
        section_results: sectionResults,
        completed_steps: completedSteps,
        current_step: currentStep,
        is_completed: completedSteps.length === 9,
      };

      // 제목이 제공된 경우 업데이트
      if (title) {
        updateData.title = title;
      }

      await supabase
        .from('strategies')
        .update(updateData)
        .eq('id', strategyId)
        .eq('user_id', user.id);
    } catch (error) {
      console.error('Auto-save error:', error);
    }
  }, [supabase, user]);

  return {
    getStrategies,
    getStrategy,
    createStrategy,
    updateStrategy,
    deleteStrategy,
    incrementUsage,
    autoSave,
  };
}
