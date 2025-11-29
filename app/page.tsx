'use client';

import React, { useState, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { Upload, FileText, X, Printer, RotateCcw, ChevronLeft, ChevronRight, Home as HomeIcon, Save, FolderOpen, LogOut, User, Crown, Trash2 } from 'lucide-react';
import { STRATEGY_SECTIONS, SectionId } from '@/lib/sections';
import { SectionCard } from '@/components/section-card';
import { StepIndicator } from '@/components/step-indicator';
import { ErrorDialog } from '@/components/ui/error-dialog';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/use-auth';
import { useStrategies, Strategy } from '@/hooks/use-strategies';

type SectionResults = Partial<Record<SectionId, Record<string, unknown>>>;
type LoadingStates = Partial<Record<SectionId, boolean>>;
type VerificationPhase = 'initial' | 'tot_verify' | 'self_refine' | null;
type PhaseStates = Partial<Record<SectionId, VerificationPhase>>;

type ViewMode = 'input' | 'wizard' | 'summary';

const PHASE_LABELS: Record<VerificationPhase & string, { title: string; description: string }> = {
  initial: { title: '초안 작성 중', description: 'AI가 비즈니스 전략을 분석하고 있습니다...' },
  tot_verify: { title: 'ToT 검증 중', description: '3가지 관점(논리성, 실행가능성, 완전성)으로 검증 중...' },
  self_refine: { title: 'Self-Refine 최종 검증', description: '자기 비평 및 개선으로 품질을 높이는 중...' },
};

export default function Home() {
  // Auth
  const { user, profile, subscription, isAuthenticated, isInitialized, signOut, canAnalyze, getRemainingAnalysis, refreshUserData } = useAuth();
  const { getStrategies, createStrategy, updateStrategy, deleteStrategy, incrementUsage, autoSave } = useStrategies();

  const [viewMode, setViewMode] = useState<ViewMode>('input');
  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());

  const [file, setFile] = useState<File | null>(null);
  const [textInput, setTextInput] = useState('');
  const [inputData, setInputData] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('text/plain');
  const [sectionResults, setSectionResults] = useState<SectionResults>({});
  const [previousResults, setPreviousResults] = useState<SectionResults>({});
  const [loadingStates, setLoadingStates] = useState<LoadingStates>({});
  const [phaseStates, setPhaseStates] = useState<PhaseStates>({});
  const [errorDialog, setErrorDialog] = useState<{ open: boolean; message: string }>({
    open: false,
    message: '',
  });

  // 저장된 전략 관련
  const [savedStrategies, setSavedStrategies] = useState<Strategy[]>([]);
  const [currentStrategyId, setCurrentStrategyId] = useState<string | null>(null);
  const [showSavedList, setShowSavedList] = useState(false);
  const [usageIncremented, setUsageIncremented] = useState(false);

  const currentSection = STRATEGY_SECTIONS[currentStep - 1];

  // 전략 목록 새로고침
  const refreshStrategies = useCallback(async () => {
    if (isAuthenticated) {
      const strategies = await getStrategies();
      setSavedStrategies(strategies);
    }
  }, [isAuthenticated, getStrategies]);

  // 저장된 전략 목록 로드
  useEffect(() => {
    refreshStrategies();
  }, [refreshStrategies]);

  // 첫 번째 섹션 결과에서 제목 추출
  const extractTitle = useCallback((results: SectionResults): string | undefined => {
    const insightIntegration = results['insightIntegration'] as Record<string, unknown> | undefined;
    if (insightIntegration) {
      // businessName, companyName, serviceName, productName 등에서 제목 추출
      const name = insightIntegration.businessName ||
                   insightIntegration.companyName ||
                   insightIntegration.serviceName ||
                   insightIntegration.productName ||
                   insightIntegration.businessOverview;
      if (typeof name === 'string' && name.trim()) {
        // 너무 긴 경우 잘라서 반환
        const trimmed = name.trim().slice(0, 50);
        return trimmed.length < name.trim().length ? `${trimmed}...` : `${trimmed} 전략`;
      }
    }
    return undefined;
  }, []);

  // 자동 저장 (결과가 변경될 때마다)
  useEffect(() => {
    if (currentStrategyId && Object.keys(sectionResults).length > 0) {
      const title = extractTitle(sectionResults);
      autoSave(currentStrategyId, sectionResults, Array.from(completedSteps), currentStep, title)
        .then(() => {
          // 저장 후 목록 새로고침 (debounce 효과를 위해 setTimeout 사용)
          setTimeout(refreshStrategies, 1000);
        });
    }
  }, [sectionResults, completedSteps, currentStep, currentStrategyId, autoSave, refreshStrategies, extractTitle]);

  // 전략 삭제 핸들러
  const handleDeleteStrategy = async (e: React.MouseEvent, strategyId: string) => {
    e.stopPropagation(); // 클릭 이벤트 전파 방지
    if (confirm('이 전략을 삭제하시겠습니까?')) {
      const success = await deleteStrategy(strategyId);
      if (success) {
        // 현재 편집 중인 전략이면 초기화
        if (currentStrategyId === strategyId) {
          resetAll();
        }
        await refreshStrategies();
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      const reader = new FileReader();

      if (selectedFile.type === 'application/pdf') {
        // PDF: base64로 읽기
        reader.onload = (event) => {
          const base64 = (event.target?.result as string).split(',')[1];
          setInputData(base64);
          setMimeType('application/pdf');
        };
        reader.readAsDataURL(selectedFile);
      } else {
        // TXT: 텍스트로 읽기
        reader.onload = (event) => {
          const text = event.target?.result as string;
          setInputData(text);
          setMimeType('text/plain');
        };
        reader.readAsText(selectedFile);
      }
    }
  };

  const handleTextSubmit = () => {
    if (textInput.trim()) {
      setInputData(textInput);
      setMimeType('text/plain');
    }
  };

  const startWizard = () => {
    if (inputData) {
      setViewMode('wizard');
      setCurrentStep(1);
    }
  };

  const resetAll = () => {
    setViewMode('input');
    setCurrentStep(1);
    setCompletedSteps(new Set());
    setFile(null);
    setTextInput('');
    setInputData(null);
    setMimeType('text/plain');
    setSectionResults({});
    setPreviousResults({});
    setLoadingStates({});
    setPhaseStates({});
    setCurrentStrategyId(null);
    setUsageIncremented(false);
  };

  // 저장된 전략 불러오기
  const loadStrategy = (strategy: Strategy) => {
    setInputData(strategy.input_data);
    setMimeType(strategy.input_type === 'pdf' ? 'application/pdf' : 'text/plain');
    setSectionResults(strategy.section_results as SectionResults);
    setCompletedSteps(new Set(strategy.completed_steps));
    setCurrentStep(strategy.current_step);
    setCurrentStrategyId(strategy.id);
    setViewMode('wizard');
    setShowSavedList(false);
    // 이미 저장된 전략은 사용량이 이미 차감된 것으로 처리
    setUsageIncremented(true);
  };

  // 새 전략 시작
  const startNewStrategy = async () => {
    console.log('startNewStrategy called:', { hasInputData: !!inputData, isAuthenticated });

    if (!inputData) {
      setErrorDialog({
        open: true,
        message: '비즈니스 자료를 먼저 입력해주세요.',
      });
      return;
    }

    // 로그인 사용자만 DB에 저장 시도
    if (isAuthenticated) {
      console.log('User is authenticated, checking usage...');
      // 사용량 체크
      if (!canAnalyze()) {
        setErrorDialog({
          open: true,
          message: `월간 분석 한도(${subscription?.monthly_analysis_limit}회)를 모두 사용했습니다. 플랜을 업그레이드하세요.`,
        });
        return;
      }

      try {
        console.log('Creating strategy...');
        const strategy = await createStrategy(
          '새 전략 문서',
          mimeType === 'application/pdf' ? 'pdf' : 'text',
          inputData
        );
        console.log('Strategy created:', strategy?.id);
        if (strategy) {
          setCurrentStrategyId(strategy.id);
        }
      } catch (error) {
        console.error('Failed to create strategy:', error);
        // DB 저장 실패해도 분석은 계속 진행 (게스트 모드로)
        console.log('Continuing without saving to DB...');
      }
    }

    console.log('Switching to wizard mode...');
    setViewMode('wizard');
    setCurrentStep(1);
  };

  const goToStep = (step: number) => {
    setCurrentStep(step);
  };

  const goToPrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const goToNextStep = () => {
    if (currentStep < STRATEGY_SECTIONS.length) {
      setCurrentStep(currentStep + 1);
    } else {
      setViewMode('summary');
    }
  };

  const markStepCompleted = (step: number) => {
    setCompletedSteps(prev => new Set([...prev, step]));
  };

  const generateSection = useCallback(async (
    sectionId: SectionId,
    additionalPrompt?: string,
    previousResult?: Record<string, unknown>
  ) => {
    console.log('generateSection called:', { sectionId, hasAdditionalPrompt: !!additionalPrompt, hasPreviousResult: !!previousResult });

    if (!inputData) {
      setErrorDialog({ open: true, message: '비즈니스 자료가 없습니다.' });
      return;
    }

    // 이전 결과 저장
    if (sectionResults[sectionId]) {
      setPreviousResults(prev => ({
        ...prev,
        [sectionId]: sectionResults[sectionId],
      }));
    }

    setLoadingStates(prev => ({ ...prev, [sectionId]: true }));

    try {
      // 첫 번째 AI 분석 시 사용량 증가 (수정 모드가 아닐 때만)
      if (isAuthenticated && !usageIncremented && !previousResult) {
        console.log('Attempting to increment usage...');
        const success = await incrementUsage();
        console.log('incrementUsage result:', success);
        if (success) {
          setUsageIncremented(true);
          // UI 업데이트를 위해 사용자 데이터 새로고침
          await refreshUserData();
        }
      }

      console.log('Starting AI analysis for section:', sectionId);

      // 수정 모드일 때는 단일 호출 (3단계 검증 생략)
      if (previousResult && additionalPrompt) {
        setPhaseStates(prev => ({ ...prev, [sectionId]: 'initial' }));

        const response = await fetch('/api/generate-section', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sectionId,
            inputData,
            mimeType,
            additionalPrompt,
            previousResult,
            phase: 'initial',
          }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to generate section');
        }

        const data = await response.json();
        setSectionResults(prev => ({ ...prev, [sectionId]: data.content }));
      } else {
        // 새로 생성할 때는 3단계 검증 수행

        // Phase 1: Initial - 초안 작성
        setPhaseStates(prev => ({ ...prev, [sectionId]: 'initial' }));
        const initialResponse = await fetch('/api/generate-section', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sectionId,
            inputData,
            mimeType,
            additionalPrompt,
            phase: 'initial',
          }),
        });

        if (!initialResponse.ok) {
          const errorData = await initialResponse.json();
          throw new Error(errorData.error || 'Failed to generate initial draft');
        }

        const initialData = await initialResponse.json();
        const draftResult = initialData.content;

        // Phase 2: ToT Verification - 다관점 검증
        setPhaseStates(prev => ({ ...prev, [sectionId]: 'tot_verify' }));
        const totResponse = await fetch('/api/generate-section', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sectionId,
            inputData,
            mimeType,
            phase: 'tot_verify',
            draftResult,
          }),
        });

        if (!totResponse.ok) {
          const errorData = await totResponse.json();
          throw new Error(errorData.error || 'Failed in ToT verification');
        }

        const totData = await totResponse.json();
        const totResult = totData.content;

        // Phase 3: Self-Refine - 자기 개선
        setPhaseStates(prev => ({ ...prev, [sectionId]: 'self_refine' }));
        const refineResponse = await fetch('/api/generate-section', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sectionId,
            inputData,
            mimeType,
            phase: 'self_refine',
            draftResult: totResult,
          }),
        });

        if (!refineResponse.ok) {
          const errorData = await refineResponse.json();
          throw new Error(errorData.error || 'Failed in Self-Refine');
        }

        const refineData = await refineResponse.json();
        setSectionResults(prev => ({ ...prev, [sectionId]: refineData.content }));
      }

      const sectionIndex = STRATEGY_SECTIONS.findIndex(s => s.id === sectionId);
      if (sectionIndex !== -1) {
        markStepCompleted(sectionIndex + 1);
      }
    } catch (error) {
      setErrorDialog({
        open: true,
        message: error instanceof Error ? error.message : 'AI 분석 중 오류가 발생했습니다.',
      });
    } finally {
      setLoadingStates(prev => ({ ...prev, [sectionId]: false }));
      setPhaseStates(prev => ({ ...prev, [sectionId]: null }));
    }
  }, [inputData, mimeType, sectionResults, isAuthenticated, usageIncremented, incrementUsage, refreshUserData]);

  const handlePrint = () => window.print();

  const handleInlineEdit = useCallback(async (
    sectionId: SectionId,
    selectedText: string,
    instruction: string,
    fieldPath: string
  ) => {
    if (!inputData || !sectionResults[sectionId]) {
      throw new Error('결과가 없습니다.');
    }

    // 이전 결과 저장
    setPreviousResults(prev => ({
      ...prev,
      [sectionId]: sectionResults[sectionId],
    }));

    const response = await fetch('/api/generate-section', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sectionId,
        inputData,
        mimeType,
        previousResult: sectionResults[sectionId],
        phase: 'inline_edit',
        selectedText,
        editInstruction: instruction,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to edit');
    }

    const data = await response.json();
    setSectionResults(prev => ({
      ...prev,
      [sectionId]: data.content,
    }));
  }, [inputData, mimeType, sectionResults]);

  // Input View
  if (viewMode === 'input') {
    return (
      <div className="min-h-screen bg-[#f7f7f7] flex flex-col">
        <ErrorDialog
          open={errorDialog.open}
          onOpenChange={(open) => setErrorDialog({ ...errorDialog, open })}
          message={errorDialog.message}
        />

        <header className="bg-white border-b-2 border-black">
          <div className="max-w-[1200px] mx-auto py-5 px-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <span className="bg-[#f37321] text-white font-black text-2xl px-2 py-1">AI</span>
              <div className="flex flex-col">
                <h1 className="text-3xl font-black text-black tracking-tighter leading-none">BizStrategist</h1>
                <span className="text-[10px] text-gray-500 tracking-widest font-bold">STEP-BY-STEP STRATEGY BUILDER</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {!isInitialized ? (
                <div className="w-6 h-6 border-2 border-gray-300 border-t-[#f37321] rounded-full animate-spin" />
              ) : isAuthenticated ? (
                <>
                  {/* 저장된 전략 버튼 */}
                  <button
                    onClick={() => setShowSavedList(!showSavedList)}
                    className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 hover:text-black border border-gray-300 hover:border-black transition-colors"
                  >
                    <FolderOpen size={16} />
                    저장된 전략 ({savedStrategies.length})
                  </button>

                  {/* 구독 정보 */}
                  <Link
                    href="/pricing"
                    className="flex items-center gap-2 px-3 py-2 text-sm font-medium"
                  >
                    <Crown size={16} className={subscription?.plan === 'free' ? 'text-gray-400' : 'text-yellow-500'} />
                    <span className="text-gray-600">
                      {subscription?.plan?.toUpperCase() || 'FREE'}
                    </span>
                    <span className="text-xs text-gray-400">
                      ({getRemainingAnalysis()}회 남음)
                    </span>
                  </Link>

                  {/* 사용자 정보 */}
                  <div className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600">
                    <User size={16} />
                    <span>{profile?.full_name || user?.email?.split('@')[0]}</span>
                  </div>

                  {/* 로그아웃 */}
                  <button
                    onClick={signOut}
                    className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 hover:text-red-600 transition-colors"
                  >
                    <LogOut size={16} />
                    로그아웃
                  </button>
                </>
              ) : (
                <>
                  <Link href="/pricing" className="text-sm text-gray-600 hover:text-black">
                    요금제
                  </Link>
                  <Link href="/auth/login" className="text-sm text-gray-600 hover:text-black">
                    로그인
                  </Link>
                  <Link
                    href="/auth/signup"
                    className="px-4 py-2 bg-[#f37321] text-white font-medium text-sm hover:bg-[#d95e0e] transition-colors"
                  >
                    회원가입
                  </Link>
                </>
              )}
            </div>
          </div>
        </header>

        {/* 저장된 전략 목록 패널 */}
        {showSavedList && isAuthenticated && (
          <div className="bg-white border-b border-gray-200 shadow-md">
            <div className="max-w-[1200px] mx-auto px-4 py-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-lg">저장된 전략 문서</h3>
                <button
                  onClick={() => setShowSavedList(false)}
                  className="p-1 hover:bg-gray-100 transition-colors"
                >
                  <X size={18} />
                </button>
              </div>
              {savedStrategies.length === 0 ? (
                <p className="text-gray-500 text-sm py-4">저장된 전략이 없습니다.</p>
              ) : (
                <div className="grid gap-3 max-h-64 overflow-y-auto">
                  {savedStrategies.map((strategy) => (
                    <div
                      key={strategy.id}
                      onClick={() => loadStrategy(strategy)}
                      className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 hover:border-[#f37321] cursor-pointer transition-colors group"
                    >
                      <div className="flex-1 min-w-0">
                        <span className="font-medium truncate block">{strategy.title}</span>
                        <div className="text-xs text-gray-500 mt-1">
                          {strategy.completed_steps.length}/9 단계 완료 |{' '}
                          {new Date(strategy.updated_at).toLocaleDateString('ko-KR')}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {strategy.is_completed && (
                          <span className="text-xs bg-green-100 text-green-700 px-2 py-1">완료</span>
                        )}
                        <button
                          onClick={(e) => handleDeleteStrategy(e, strategy.id)}
                          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors opacity-0 group-hover:opacity-100"
                          title="삭제"
                        >
                          <Trash2 size={14} />
                        </button>
                        <ChevronRight size={16} className="text-gray-400" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        <main className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-black mb-3">비즈니스 자료를 입력하세요</h2>
              <p className="text-gray-600">PDF 파일 또는 텍스트를 입력하면 9단계 전략 분석을 시작합니다.</p>
            </div>

            <div className="bg-white border border-gray-200 shadow-lg p-8">
              {inputData ? (
                <div className="space-y-6">
                  <div className="flex items-center justify-between bg-green-50 border border-green-200 p-4">
                    <div className="flex items-center gap-3">
                      <FileText className="text-green-600" size={28} />
                      <div>
                        <span className="font-bold text-green-800 text-lg">
                          {file ? file.name : '텍스트 입력 완료'}
                        </span>
                        <p className="text-sm text-green-600">자료가 준비되었습니다.</p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setFile(null);
                        setInputData(null);
                      }}
                      className="p-2 hover:bg-green-100 transition-colors"
                    >
                      <X size={20} className="text-green-600" />
                    </button>
                  </div>

                  <button
                    onClick={startNewStrategy}
                    className="w-full py-4 bg-[#f37321] text-white font-bold text-xl hover:bg-[#d95e0e] transition-colors"
                  >
                    전략 분석 시작하기
                  </button>

                  {/* 로그인 안내 */}
                  {!isAuthenticated && (
                    <div className="bg-blue-50 border border-blue-200 p-4 text-sm">
                      <p className="text-blue-800">
                        <span className="font-bold">게스트 모드</span>로 분석을 시작합니다.
                        결과를 저장하려면{' '}
                        <Link href="/auth/signup" className="text-[#f37321] font-bold hover:underline">
                          회원가입
                        </Link>
                        을 해주세요.
                      </p>
                    </div>
                  )}

                  {/* 사용량 안내 */}
                  {isAuthenticated && subscription && (
                    <div className="bg-gray-50 border border-gray-200 p-4 text-sm">
                      <p className="text-gray-600">
                        <span className="font-bold">{subscription.plan?.toUpperCase()}</span> 플랜 |
                        이번 달 남은 분석: <span className="font-bold text-[#f37321]">{getRemainingAnalysis()}</span>회
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="border-2 border-dashed border-gray-300 p-8 text-center hover:border-[#f37321] transition-colors cursor-pointer relative group">
                    <input
                      type="file"
                      onChange={handleFileChange}
                      accept=".txt,.pdf"
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <Upload size={48} className="mx-auto mb-3 text-gray-400 group-hover:text-[#f37321]" />
                    <span className="font-bold text-lg block">파일 업로드</span>
                    <span className="text-sm text-gray-400">PDF, TXT 파일을 드래그하거나 클릭하세요</span>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex-1 h-px bg-gray-300"></div>
                    <span className="text-sm text-gray-400 font-medium">또는</span>
                    <div className="flex-1 h-px bg-gray-300"></div>
                  </div>

                  <div>
                    <textarea
                      value={textInput}
                      onChange={(e) => setTextInput(e.target.value)}
                      placeholder="비즈니스 아이디어나 자료를 직접 입력하세요..."
                      className="w-full p-4 border border-gray-300 text-sm resize-none focus:border-[#f37321] focus:outline-none h-40"
                    />
                    <button
                      onClick={handleTextSubmit}
                      disabled={!textInput.trim()}
                      className={cn(
                        "w-full mt-3 py-3 font-bold transition-colors",
                        textInput.trim()
                          ? "bg-gray-900 text-white hover:bg-gray-800"
                          : "bg-gray-200 text-gray-400 cursor-not-allowed"
                      )}
                    >
                      텍스트 입력 확정
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Wizard View - Left Sidebar Layout
  if (viewMode === 'wizard') {
    return (
      <div className="h-screen flex bg-[#f7f7f7] overflow-hidden">
        <ErrorDialog
          open={errorDialog.open}
          onOpenChange={(open) => setErrorDialog({ ...errorDialog, open })}
          message={errorDialog.message}
        />

        {/* Left Sidebar - Logo + Step Indicator */}
        <aside className="w-72 bg-white border-r border-gray-200 flex-shrink-0 flex flex-col no-print">
          {/* Logo */}
          <div className="p-5 border-b-2 border-black">
            <div className="flex items-center gap-2">
              <span className="bg-[#f37321] text-white font-black text-xl px-2 py-1">AI</span>
              <div className="flex flex-col">
                <h1 className="text-xl font-black text-black tracking-tighter leading-none">BizStrategist</h1>
                <span className="text-[8px] text-gray-500 tracking-widest font-bold">STRATEGY BUILDER</span>
              </div>
            </div>
          </div>

          {/* Step Indicator */}
          <div className="flex-1 overflow-y-auto">
            <div className="p-4 border-b border-gray-100">
              <h2 className="font-bold text-xs text-gray-400 uppercase tracking-wider">진행 단계</h2>
            </div>
            <div className="p-4">
              <StepIndicator
                currentStep={currentStep}
                completedSteps={completedSteps}
                onStepClick={goToStep}
              />
            </div>
          </div>

          {/* User Info */}
          {isAuthenticated && (
            <div className="p-4 border-t border-gray-200 bg-gray-50">
              <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                <User size={14} />
                <span className="truncate">{profile?.full_name || user?.email?.split('@')[0]}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Crown size={12} className={subscription?.plan === 'free' ? 'text-gray-400' : 'text-yellow-500'} />
                <span>{subscription?.plan?.toUpperCase()} | {getRemainingAnalysis()}회 남음</span>
              </div>
              {currentStrategyId && (
                <div className="mt-2 flex items-center gap-1 text-xs text-green-600">
                  <Save size={12} />
                  <span>자동 저장 중</span>
                </div>
              )}
            </div>
          )}

          {/* Sidebar Footer */}
          <div className="p-4 border-t border-gray-200 space-y-2">
            <button
              onClick={() => setViewMode('input')}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 hover:text-black border border-gray-300 hover:border-black transition-colors"
            >
              <HomeIcon size={14} /> 처음으로
            </button>
            <button
              onClick={resetAll}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-white bg-gray-900 hover:bg-gray-800 transition-colors"
            >
              <RotateCcw size={14} /> 새로 시작
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Section Card - Takes remaining height */}
          <div className="flex-1 p-6 overflow-hidden">
            <SectionCard
              section={currentSection}
              result={sectionResults[currentSection.id] || null}
              previousResult={previousResults[currentSection.id] || null}
              isLoading={loadingStates[currentSection.id] || false}
              currentPhase={phaseStates[currentSection.id] || null}
              onGenerate={(additionalPrompt) => generateSection(currentSection.id, additionalPrompt)}
              onRegenerate={(additionalPrompt, previousResult) =>
                generateSection(currentSection.id, additionalPrompt, previousResult)
              }
              onInlineEdit={(selectedText, instruction, fieldPath) =>
                handleInlineEdit(currentSection.id, selectedText, instruction, fieldPath)
              }
            />
          </div>

          {/* Navigation Buttons */}
          <div className="flex-shrink-0 bg-white border-t border-gray-200 px-6 py-4 flex justify-between items-center no-print">
            <button
              onClick={goToPrevStep}
              disabled={currentStep === 1}
              className={cn(
                "flex items-center gap-2 px-6 py-2.5 font-bold transition-colors",
                currentStep === 1
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                  : "bg-white border border-gray-300 text-gray-700 hover:border-black hover:text-black"
              )}
            >
              <ChevronLeft size={18} /> 이전 단계
            </button>

            <span className="text-sm text-gray-500 font-medium">
              {currentStep} / {STRATEGY_SECTIONS.length} 단계
            </span>

            <button
              onClick={goToNextStep}
              disabled={!sectionResults[currentSection.id]}
              className={cn(
                "flex items-center gap-2 px-6 py-2.5 font-bold transition-colors",
                !sectionResults[currentSection.id]
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                  : currentStep === STRATEGY_SECTIONS.length
                    ? "bg-green-600 text-white hover:bg-green-700"
                    : "bg-[#f37321] text-white hover:bg-[#d95e0e]"
              )}
            >
              {currentStep === STRATEGY_SECTIONS.length ? '결과 보기' : '다음 단계'} <ChevronRight size={18} />
            </button>
          </div>
        </main>
      </div>
    );
  }

  // Summary View
  return (
    <div className="min-h-screen bg-[#f7f7f7]">
      <ErrorDialog
        open={errorDialog.open}
        onOpenChange={(open) => setErrorDialog({ ...errorDialog, open })}
        message={errorDialog.message}
      />

      <header className="bg-white border-b-2 border-black sticky top-0 z-50 no-print">
        <div className="max-w-[1200px] mx-auto py-4 px-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="bg-[#f37321] text-white font-black text-xl px-2 py-1">AI</span>
            <div className="flex flex-col">
              <h1 className="text-2xl font-black text-black tracking-tighter leading-none">BizStrategist</h1>
              <span className="text-[9px] text-gray-500 tracking-widest font-bold">STRATEGY REPORT</span>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setViewMode('wizard')}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 hover:text-black border border-gray-300 hover:border-black transition-colors"
            >
              <ChevronLeft size={16} /> 수정하기
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 hover:text-black border border-gray-300 hover:border-black transition-colors"
            >
              <Printer size={16} /> 인쇄
            </button>
            <button
              onClick={resetAll}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-gray-900 hover:bg-gray-800 transition-colors"
            >
              <RotateCcw size={16} /> 새로 시작
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1000px] mx-auto px-4 py-8">
        <div className="bg-white border border-gray-200 shadow-lg">
          <div className="border-b-4 border-black p-8">
            <span className="text-[#f37321] text-xs font-bold uppercase tracking-wider">Business Strategy Report</span>
            <h1 className="text-3xl font-black text-black mt-2 mb-4">
              9단계 비즈니스 전략 리포트
            </h1>
            <div className="text-sm text-gray-500">
              작성일: {new Date().toLocaleDateString('ko-KR')} | 작성자: BizStrategist AI
            </div>
          </div>

          <div className="divide-y divide-gray-200">
            {STRATEGY_SECTIONS.map((section) => {
              const result = sectionResults[section.id];
              if (!result) return null;

              return (
                <div key={section.id} className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="bg-[#f37321] text-white text-xs font-bold px-2 py-1">
                      STEP {section.step}
                    </span>
                    <h2 className="text-xl font-bold">{section.title}</h2>
                    <span className="text-sm text-gray-500">({section.subtitle})</span>
                    <button
                      onClick={() => {
                        setCurrentStep(section.step);
                        setViewMode('wizard');
                      }}
                      className="ml-auto text-xs text-[#f37321] hover:underline no-print"
                    >
                      수정
                    </button>
                  </div>
                  <div className="bg-gray-50 border border-gray-200 p-4 max-h-96 overflow-y-auto">
                    <RenderResult data={result} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}

function RenderResult({ data }: { data: Record<string, unknown> }) {
  const renderValue = (value: unknown, depth = 0): React.ReactNode => {
    if (value === null || value === undefined) return null;

    if (typeof value === 'string') {
      return <span className="text-gray-700">{value}</span>;
    }

    if (Array.isArray(value)) {
      return (
        <ul className="list-disc pl-4 space-y-1">
          {value.map((item, idx) => (
            <li key={idx} className="text-sm text-gray-700">
              {typeof item === 'object' ? renderValue(item, depth + 1) : String(item)}
            </li>
          ))}
        </ul>
      );
    }

    if (typeof value === 'object') {
      return (
        <div className={cn("space-y-3", depth > 0 && "pl-3 border-l-2 border-gray-200")}>
          {Object.entries(value as Record<string, unknown>).map(([key, val]) => (
            <div key={key}>
              <span className="text-xs font-bold text-gray-500 uppercase block mb-1">
                {formatKey(key)}
              </span>
              {renderValue(val, depth + 1)}
            </div>
          ))}
        </div>
      );
    }

    return <span>{String(value)}</span>;
  };

  return <>{renderValue(data)}</>;
}

function formatKey(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, str => str.toUpperCase())
    .trim();
}
