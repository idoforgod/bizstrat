-- 구독 플랜 ENUM
CREATE TYPE subscription_plan AS ENUM ('free', 'basic', 'pro', 'enterprise');
CREATE TYPE subscription_status AS ENUM ('active', 'canceled', 'expired', 'trial');

-- 구독 테이블
CREATE TABLE IF NOT EXISTS public.subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    plan subscription_plan DEFAULT 'free' NOT NULL,
    status subscription_status DEFAULT 'active' NOT NULL,
    -- 사용량 제한
    monthly_analysis_limit INTEGER DEFAULT 3 NOT NULL, -- 월간 분석 가능 횟수
    monthly_analysis_used INTEGER DEFAULT 0 NOT NULL,  -- 이번 달 사용 횟수
    -- 결제 정보
    stripe_customer_id TEXT,
    stripe_subscription_id TEXT,
    -- 기간
    current_period_start TIMESTAMPTZ,
    current_period_end TIMESTAMPTZ,
    trial_end TIMESTAMPTZ,
    -- 메타데이터
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,

    UNIQUE(user_id)
);

-- RLS 비활성화
ALTER TABLE public.subscriptions DISABLE ROW LEVEL SECURITY;

-- updated_at 트리거
CREATE TRIGGER update_subscriptions_updated_at
    BEFORE UPDATE ON public.subscriptions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- 신규 사용자에게 자동으로 무료 구독 생성
CREATE OR REPLACE FUNCTION public.handle_new_subscription()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.subscriptions (user_id, plan, status, monthly_analysis_limit)
    VALUES (NEW.id, 'free', 'active', 3);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_profile_created
    AFTER INSERT ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_subscription();

-- 구독 플랜별 제한 설정
COMMENT ON TABLE public.subscriptions IS '
플랜별 월간 분석 제한:
- free: 3회
- basic: 30회
- pro: 100회
- enterprise: 무제한 (999999)
';
