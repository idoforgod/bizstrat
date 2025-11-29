-- 전략 문서 테이블
CREATE TABLE IF NOT EXISTS public.strategies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    -- 문서 정보
    title TEXT NOT NULL DEFAULT '새 전략 문서',
    description TEXT,
    -- 원본 입력 데이터
    input_type TEXT NOT NULL DEFAULT 'text', -- 'text' | 'pdf'
    input_data TEXT, -- 원본 텍스트 또는 PDF 파일 경로
    -- 각 단계별 결과 (JSON)
    section_results JSONB DEFAULT '{}'::jsonb NOT NULL,
    -- 완료 상태
    completed_steps INTEGER[] DEFAULT '{}'::INTEGER[] NOT NULL,
    current_step INTEGER DEFAULT 1 NOT NULL,
    is_completed BOOLEAN DEFAULT FALSE NOT NULL,
    -- 메타데이터
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- RLS 비활성화
ALTER TABLE public.strategies DISABLE ROW LEVEL SECURITY;

-- 인덱스
CREATE INDEX idx_strategies_user_id ON public.strategies(user_id);
CREATE INDEX idx_strategies_created_at ON public.strategies(created_at DESC);

-- updated_at 트리거
CREATE TRIGGER update_strategies_updated_at
    BEFORE UPDATE ON public.strategies
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- 분석 사용량 증가 함수
CREATE OR REPLACE FUNCTION increment_analysis_usage(p_user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
    v_limit INTEGER;
    v_used INTEGER;
BEGIN
    SELECT monthly_analysis_limit, monthly_analysis_used
    INTO v_limit, v_used
    FROM public.subscriptions
    WHERE user_id = p_user_id;

    IF v_used >= v_limit THEN
        RETURN FALSE; -- 한도 초과
    END IF;

    UPDATE public.subscriptions
    SET monthly_analysis_used = monthly_analysis_used + 1
    WHERE user_id = p_user_id;

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 월간 사용량 초기화 함수 (매월 1일에 실행)
CREATE OR REPLACE FUNCTION reset_monthly_usage()
RETURNS void AS $$
BEGIN
    UPDATE public.subscriptions
    SET monthly_analysis_used = 0;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
