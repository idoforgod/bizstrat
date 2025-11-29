-- 기존 함수 삭제 (반환 타입 변경을 위해)
DROP FUNCTION IF EXISTS public.increment_analysis_usage(UUID);

-- 분석 사용량 증가 함수
CREATE OR REPLACE FUNCTION public.increment_analysis_usage(p_user_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE public.subscriptions
    SET monthly_analysis_used = monthly_analysis_used + 1,
        updated_at = NOW()
    WHERE user_id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 함수 설명
COMMENT ON FUNCTION public.increment_analysis_usage IS '사용자의 월간 분석 사용 횟수를 1 증가시킵니다.';
