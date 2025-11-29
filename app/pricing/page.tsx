'use client';

import React from 'react';
import Link from 'next/link';
import { Check, Sparkles } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { cn } from '@/lib/utils';

const plans = [
  {
    id: 'free',
    name: 'Free',
    price: '0',
    period: '월',
    description: '개인 사용자를 위한 기본 플랜',
    features: [
      '월 3회 AI 전략 분석',
      '9단계 비즈니스 전략 리포트',
      'ToT + Self-Refine 검증',
      'PDF/텍스트 입력 지원',
    ],
    limitations: [
      '분석 결과 저장 불가',
      '이메일 지원만 가능',
    ],
    cta: '무료로 시작하기',
    popular: false,
  },
  {
    id: 'basic',
    name: 'Basic',
    price: '29,000',
    period: '월',
    description: '스타트업과 소규모 팀을 위한 플랜',
    features: [
      '월 30회 AI 전략 분석',
      '9단계 비즈니스 전략 리포트',
      'ToT + Self-Refine 검증',
      'PDF/텍스트 입력 지원',
      '분석 결과 클라우드 저장',
      '분석 히스토리 열람',
    ],
    limitations: [],
    cta: '시작하기',
    popular: false,
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '79,000',
    period: '월',
    description: '성장하는 비즈니스를 위한 플랜',
    features: [
      '월 100회 AI 전략 분석',
      '9단계 비즈니스 전략 리포트',
      'ToT + Self-Refine 검증',
      'PDF/텍스트 입력 지원',
      '분석 결과 클라우드 저장',
      '분석 히스토리 열람',
      '우선 지원',
      '팀 협업 기능 (예정)',
    ],
    limitations: [],
    cta: '시작하기',
    popular: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: '문의',
    period: '',
    description: '대기업 및 맞춤형 솔루션이 필요한 고객',
    features: [
      '무제한 AI 전략 분석',
      '전용 API 액세스',
      '맞춤형 분석 템플릿',
      '전담 계정 매니저',
      'SLA 보장',
      '온프레미스 설치 옵션',
    ],
    limitations: [],
    cta: '문의하기',
    popular: false,
  },
];

export default function PricingPage() {
  const { isAuthenticated, subscription } = useAuth();

  const handleSubscribe = async (planId: string) => {
    if (!isAuthenticated) {
      window.location.href = '/auth/login?redirect=/pricing';
      return;
    }

    // TODO: Stripe 결제 연동
    alert(`${planId} 플랜 구독은 아직 준비 중입니다.`);
  };

  return (
    <div className="min-h-screen bg-[#f7f7f7]">
      {/* Header */}
      <header className="bg-white border-b-2 border-black">
        <div className="max-w-[1200px] mx-auto py-5 px-4 flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2">
            <span className="bg-[#f37321] text-white font-black text-2xl px-2 py-1">AI</span>
            <div className="flex flex-col">
              <h1 className="text-3xl font-black text-black tracking-tighter leading-none">BizStrategist</h1>
              <span className="text-[10px] text-gray-500 tracking-widest font-bold">STEP-BY-STEP STRATEGY BUILDER</span>
            </div>
          </Link>

          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <Link
                href="/"
                className="px-4 py-2 bg-[#f37321] text-white font-medium hover:bg-[#d95e0e] transition-colors"
              >
                대시보드
              </Link>
            ) : (
              <>
                <Link href="/auth/login" className="text-gray-600 hover:text-black">
                  로그인
                </Link>
                <Link
                  href="/auth/signup"
                  className="px-4 py-2 bg-[#f37321] text-white font-medium hover:bg-[#d95e0e] transition-colors"
                >
                  회원가입
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-[1200px] mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-black mb-4">요금제 선택</h2>
          <p className="text-gray-600 text-lg">
            비즈니스 규모에 맞는 플랜을 선택하세요
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={cn(
                "bg-white border shadow-sm flex flex-col",
                plan.popular
                  ? "border-[#f37321] ring-2 ring-[#f37321]"
                  : "border-gray-200"
              )}
            >
              {plan.popular && (
                <div className="bg-[#f37321] text-white text-center py-2 text-sm font-bold flex items-center justify-center gap-2">
                  <Sparkles size={16} />
                  가장 인기 있는 플랜
                </div>
              )}

              <div className="p-6 flex-1 flex flex-col">
                <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                <div className="mb-4">
                  <span className="text-3xl font-black">
                    {plan.price === '문의' ? '' : '₩'}
                    {plan.price}
                  </span>
                  {plan.period && (
                    <span className="text-gray-500">/{plan.period}</span>
                  )}
                </div>
                <p className="text-sm text-gray-600 mb-6">{plan.description}</p>

                <ul className="space-y-3 mb-6 flex-1">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm">
                      <Check size={16} className="text-green-500 mt-0.5 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                  {plan.limitations.map((limitation, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-gray-400">
                      <span className="w-4 text-center">-</span>
                      {limitation}
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => handleSubscribe(plan.id)}
                  disabled={subscription?.plan === plan.id}
                  className={cn(
                    "w-full py-3 font-bold transition-colors",
                    subscription?.plan === plan.id
                      ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                      : plan.popular
                        ? "bg-[#f37321] text-white hover:bg-[#d95e0e]"
                        : "bg-gray-900 text-white hover:bg-gray-800"
                  )}
                >
                  {subscription?.plan === plan.id ? '현재 플랜' : plan.cta}
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center text-sm text-gray-500">
          <p>모든 플랜은 부가세 별도입니다. 언제든지 취소 가능합니다.</p>
          <p className="mt-2">
            문의사항이 있으신가요?{' '}
            <a href="mailto:support@bizstrategist.ai" className="text-[#f37321] hover:underline">
              support@bizstrategist.ai
            </a>
          </p>
        </div>
      </main>
    </div>
  );
}
