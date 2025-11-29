'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Loader2, Sparkles, RefreshCw, Send, X, MessageSquare } from 'lucide-react';
import { cn } from '@/lib/utils';
import { STRATEGY_SECTIONS } from '@/lib/sections';

type VerificationPhase = 'initial' | 'tot_verify' | 'self_refine' | null;

const PHASE_INFO: Record<string, { title: string; description: string; step: number }> = {
  initial: { title: '1단계: 초안 작성', description: 'AI가 비즈니스 전략을 분석하고 있습니다...', step: 1 },
  tot_verify: { title: '2단계: ToT 검증', description: '논리성 · 실행가능성 · 완전성 관점으로 검증 중...', step: 2 },
  self_refine: { title: '3단계: Self-Refine', description: '자기 비평 및 개선으로 품질을 높이는 중...', step: 3 },
};

interface SelectionPopupState {
  show: boolean;
  x: number;
  y: number;
  selectedText: string;
  fieldPath: string;
}

interface SectionCardProps {
  section: typeof STRATEGY_SECTIONS[number];
  result: Record<string, unknown> | null;
  previousResult: Record<string, unknown> | null;
  isLoading: boolean;
  currentPhase: VerificationPhase;
  onGenerate: (additionalPrompt?: string) => void;
  onRegenerate: (additionalPrompt: string, previousResult: Record<string, unknown>) => void;
  onInlineEdit?: (selectedText: string, instruction: string, fieldPath: string) => Promise<void>;
}

export function SectionCard({
  section,
  result,
  previousResult,
  isLoading,
  currentPhase,
  onGenerate,
  onRegenerate,
  onInlineEdit,
}: SectionCardProps) {
  const [additionalPrompt, setAdditionalPrompt] = useState('');
  const [showChanges, setShowChanges] = useState(true);
  const [selectionPopup, setSelectionPopup] = useState<SelectionPopupState>({
    show: false,
    x: 0,
    y: 0,
    selectedText: '',
    fieldPath: '',
  });
  const [inlineInstruction, setInlineInstruction] = useState('');
  const [isInlineLoading, setIsInlineLoading] = useState(false);
  const resultContainerRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);

  // 텍스트 선택 감지
  const handleTextSelection = useCallback(() => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || !selection.toString().trim()) {
      return;
    }

    const selectedText = selection.toString().trim();
    if (selectedText.length < 2) return;

    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    const containerRect = resultContainerRef.current?.getBoundingClientRect();

    if (!containerRect) return;

    // 선택된 텍스트의 field path 찾기
    let fieldPath = '';
    let element = range.startContainer.parentElement;
    while (element && element !== resultContainerRef.current) {
      const dataPath = element.getAttribute('data-field-path');
      if (dataPath) {
        fieldPath = dataPath;
        break;
      }
      element = element.parentElement;
    }

    setSelectionPopup({
      show: true,
      x: rect.left - containerRect.left + rect.width / 2,
      y: rect.top - containerRect.top - 10,
      selectedText,
      fieldPath,
    });
  }, []);

  // 팝업 외부 클릭 시 닫기
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
        setSelectionPopup(prev => ({ ...prev, show: false }));
        setInlineInstruction('');
      }
    };

    if (selectionPopup.show) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [selectionPopup.show]);

  const handleInlineSubmit = async () => {
    if (!inlineInstruction.trim() || !onInlineEdit) return;

    setIsInlineLoading(true);
    try {
      await onInlineEdit(selectionPopup.selectedText, inlineInstruction, selectionPopup.fieldPath);
      setSelectionPopup(prev => ({ ...prev, show: false }));
      setInlineInstruction('');
    } catch (error) {
      console.error('Inline edit failed:', error);
    } finally {
      setIsInlineLoading(false);
    }
  };

  const handleGenerate = () => {
    if (result) {
      onRegenerate(additionalPrompt, result);
    } else {
      onGenerate(additionalPrompt || undefined);
    }
    setAdditionalPrompt('');
  };

  const hasChanges = previousResult && result && JSON.stringify(previousResult) !== JSON.stringify(result);

  return (
    <div className="border border-gray-200 bg-white shadow-sm h-full flex flex-col">
      {/* Header */}
      <div className="border-b border-gray-200 p-4 flex-shrink-0">
        <div className="flex items-center gap-3">
          <span className="bg-[#f37321] text-white text-xs font-bold px-2 py-1">
            STEP {section.step}
          </span>
          <div>
            <h3 className="font-bold text-lg text-gray-900">{section.title}</h3>
            <p className="text-xs text-gray-500">{section.subtitle}</p>
          </div>
        </div>
        <p className="text-sm text-gray-600 mt-2">{section.description}</p>
      </div>

      {/* Content - Scrollable */}
      <div className="flex-1 overflow-hidden flex flex-col min-h-0">
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center p-8">
            <div className="flex flex-col items-center gap-4 w-full max-w-md">
              {/* Progress Steps */}
              <div className="w-full flex items-center justify-between mb-2">
                {['initial', 'tot_verify', 'self_refine'].map((phase, idx) => {
                  const info = PHASE_INFO[phase];
                  const isCurrent = currentPhase === phase;
                  const isCompleted = currentPhase && info.step < PHASE_INFO[currentPhase].step;

                  return (
                    <div key={phase} className="flex items-center">
                      <div className="flex flex-col items-center">
                        <div
                          className={cn(
                            "w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all",
                            isCurrent
                              ? "bg-[#f37321] text-white ring-4 ring-orange-200 animate-pulse"
                              : isCompleted
                                ? "bg-green-500 text-white"
                                : "bg-gray-200 text-gray-500"
                          )}
                        >
                          {isCompleted ? '✓' : idx + 1}
                        </div>
                        <span
                          className={cn(
                            "text-[10px] mt-1 text-center font-medium",
                            isCurrent ? "text-[#f37321]" : isCompleted ? "text-green-600" : "text-gray-400"
                          )}
                        >
                          {phase === 'initial' ? '초안' : phase === 'tot_verify' ? 'ToT' : 'Refine'}
                        </span>
                      </div>
                      {idx < 2 && (
                        <div
                          className={cn(
                            "w-12 h-0.5 mx-1",
                            isCompleted ? "bg-green-500" : "bg-gray-200"
                          )}
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Current Phase Info */}
              <div className="text-center">
                <Loader2 className="animate-spin text-[#f37321] mx-auto mb-3" size={36} />
                {currentPhase && PHASE_INFO[currentPhase] && (
                  <>
                    <span className="text-sm font-bold text-gray-900 block">
                      {PHASE_INFO[currentPhase].title}
                    </span>
                    <span className="text-xs text-gray-500 block mt-1">
                      {PHASE_INFO[currentPhase].description}
                    </span>
                  </>
                )}
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                <div
                  className="h-full bg-[#f37321] transition-all duration-500 ease-out"
                  style={{
                    width: currentPhase
                      ? `${(PHASE_INFO[currentPhase].step / 3) * 100}%`
                      : '0%',
                  }}
                />
              </div>
            </div>
          </div>
        ) : result ? (
          <div className="flex-1 flex flex-col min-h-0">
            {/* Changes Toggle */}
            {hasChanges && (
              <div className="flex-shrink-0 px-4 py-2 bg-yellow-50 border-b border-yellow-200 flex items-center justify-between">
                <span className="text-xs text-yellow-800 font-medium">
                  이전 버전과 비교하여 변경된 내용이 있습니다
                </span>
                <button
                  onClick={() => setShowChanges(!showChanges)}
                  className="text-xs text-yellow-700 hover:text-yellow-900 font-medium"
                >
                  {showChanges ? '변경점 숨기기' : '변경점 보기'}
                </button>
              </div>
            )}

            {/* Result - Scrollable */}
            <div
              ref={resultContainerRef}
              className="flex-1 overflow-y-auto p-4 relative"
              onMouseUp={handleTextSelection}
            >
              <RenderResult
                data={result}
                previousData={showChanges ? previousResult : null}
              />

              {/* Selection Popup */}
              {selectionPopup.show && (
                <div
                  ref={popupRef}
                  className="absolute z-50 bg-white border border-gray-300 shadow-xl rounded-lg p-3 w-80"
                  style={{
                    left: Math.max(10, Math.min(selectionPopup.x - 160, (resultContainerRef.current?.offsetWidth || 320) - 330)),
                    top: Math.max(10, selectionPopup.y - 150),
                  }}
                >
                  {/* Selected Text Preview */}
                  <div className="mb-3">
                    <div className="flex items-center gap-2 mb-2">
                      <MessageSquare size={14} className="text-[#f37321]" />
                      <span className="text-xs font-bold text-gray-500 uppercase">선택된 텍스트</span>
                      <button
                        onClick={() => {
                          setSelectionPopup(prev => ({ ...prev, show: false }));
                          setInlineInstruction('');
                        }}
                        className="ml-auto p-1 hover:bg-gray-100 rounded"
                      >
                        <X size={14} className="text-gray-400" />
                      </button>
                    </div>
                    <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded border border-gray-200 max-h-16 overflow-y-auto">
                      "{selectionPopup.selectedText.length > 100
                        ? selectionPopup.selectedText.substring(0, 100) + '...'
                        : selectionPopup.selectedText}"
                    </div>
                  </div>

                  {/* Instruction Input */}
                  <div className="space-y-2">
                    <textarea
                      value={inlineInstruction}
                      onChange={(e) => setInlineInstruction(e.target.value)}
                      placeholder="이 부분을 어떻게 수정할까요? 예: 더 구체적으로, 다른 표현으로, 내용 추가..."
                      className="w-full p-2 border border-gray-300 text-sm resize-none h-16 focus:border-[#f37321] focus:outline-none rounded"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleInlineSubmit();
                        }
                      }}
                    />
                    <button
                      onClick={handleInlineSubmit}
                      disabled={isInlineLoading || !inlineInstruction.trim()}
                      className={cn(
                        "w-full py-2 flex items-center justify-center gap-2 text-sm font-medium rounded transition-colors",
                        inlineInstruction.trim() && !isInlineLoading
                          ? "bg-[#f37321] text-white hover:bg-[#d95e0e]"
                          : "bg-gray-200 text-gray-400 cursor-not-allowed"
                      )}
                    >
                      {isInlineLoading ? (
                        <>
                          <Loader2 size={14} className="animate-spin" />
                          AI 수정 중...
                        </>
                      ) : (
                        <>
                          <Send size={14} />
                          AI로 수정하기
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Additional Prompt */}
            <div className="flex-shrink-0 border-t border-gray-200 p-4 bg-gray-50">
              <label className="text-xs font-bold text-gray-500 uppercase block mb-2">
                추가 요청사항
              </label>
              <div className="flex gap-2">
                <textarea
                  value={additionalPrompt}
                  onChange={(e) => setAdditionalPrompt(e.target.value)}
                  placeholder="예: 타겟을 20대로 좁혀주세요, 더 구체적으로 작성해주세요..."
                  className="flex-1 p-3 border border-gray-300 text-sm resize-none h-16 focus:border-[#f37321] focus:outline-none"
                />
                <button
                  onClick={handleGenerate}
                  disabled={isLoading || !additionalPrompt.trim()}
                  className={cn(
                    "px-4 flex items-center gap-2 transition-colors",
                    additionalPrompt.trim()
                      ? "bg-gray-900 text-white hover:bg-gray-800"
                      : "bg-gray-200 text-gray-400 cursor-not-allowed"
                  )}
                >
                  <RefreshCw size={16} />
                  <span className="text-sm font-medium">개선</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col p-4">
            <div className="flex-1 flex flex-col justify-center">
              <textarea
                value={additionalPrompt}
                onChange={(e) => setAdditionalPrompt(e.target.value)}
                placeholder="추가 요청사항이 있다면 입력하세요 (선택사항)..."
                className="w-full p-3 border border-gray-300 text-sm resize-none h-20 focus:border-[#f37321] focus:outline-none mb-4"
              />
              <button
                onClick={() => onGenerate(additionalPrompt || undefined)}
                disabled={isLoading}
                className="w-full py-4 bg-[#f37321] text-white font-bold hover:bg-[#d95e0e] transition-colors flex items-center justify-center gap-2"
              >
                <Sparkles size={20} />
                AI 분석 시작
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface RenderResultProps {
  data: Record<string, unknown>;
  previousData: Record<string, unknown> | null;
}

function RenderResult({ data, previousData }: RenderResultProps) {
  const getValueChange = (
    currentValue: unknown,
    prevValue: unknown
  ): 'added' | 'modified' | 'removed' | 'unchanged' => {
    if (prevValue === undefined && currentValue !== undefined) return 'added';
    if (prevValue !== undefined && currentValue === undefined) return 'removed';
    if (JSON.stringify(currentValue) !== JSON.stringify(prevValue)) return 'modified';
    return 'unchanged';
  };

  const renderValue = (
    value: unknown,
    prevValue: unknown,
    depth = 0,
    path = ''
  ): React.ReactNode => {
    if (value === null || value === undefined) return null;

    const changeType = previousData ? getValueChange(value, prevValue) : 'unchanged';

    if (typeof value === 'string') {
      const isChanged = changeType === 'added' || changeType === 'modified';
      return (
        <span
          data-field-path={path}
          className={cn(
            "text-gray-700 cursor-text select-text",
            isChanged && "bg-yellow-100 border-l-2 border-yellow-500 pl-2 block"
          )}
        >
          {value}
          {isChanged && (
            <span className="ml-2 text-xs text-yellow-600 font-medium">
              {changeType === 'added' ? '(추가됨)' : '(수정됨)'}
            </span>
          )}
        </span>
      );
    }

    if (Array.isArray(value)) {
      const prevArray = Array.isArray(prevValue) ? prevValue : [];
      return (
        <ul className="list-disc pl-4 space-y-1">
          {value.map((item, idx) => {
            const prevItem = prevArray[idx];
            const itemChange = previousData ? getValueChange(item, prevItem) : 'unchanged';
            const isNew = itemChange === 'added' || (idx >= prevArray.length);
            const itemPath = `${path}[${idx}]`;

            return (
              <li
                key={idx}
                data-field-path={itemPath}
                className={cn(
                  "text-sm text-gray-700 cursor-text select-text",
                  isNew && "bg-green-50 border-l-2 border-green-500 pl-2 -ml-4 list-none"
                )}
              >
                {typeof item === 'object'
                  ? renderValue(item, prevItem, depth + 1, itemPath)
                  : (
                    <>
                      {String(item)}
                      {isNew && (
                        <span className="ml-2 text-xs text-green-600 font-medium">(추가됨)</span>
                      )}
                    </>
                  )}
              </li>
            );
          })}
        </ul>
      );
    }

    if (typeof value === 'object') {
      const prevObj = (typeof prevValue === 'object' && prevValue !== null)
        ? prevValue as Record<string, unknown>
        : {};

      return (
        <div className={cn("space-y-3", depth > 0 && "pl-3 border-l-2 border-gray-200")}>
          {Object.entries(value as Record<string, unknown>).map(([key, val]) => {
            const prevVal = prevObj[key];
            const keyChange = previousData ? getValueChange(val, prevVal) : 'unchanged';
            const fieldPath = path ? `${path}.${key}` : key;

            return (
              <div
                key={key}
                data-field-path={fieldPath}
                className={cn(
                  keyChange === 'added' && "bg-green-50 p-2 -m-1 border-l-2 border-green-500",
                  keyChange === 'modified' && depth === 0 && "bg-yellow-50/50 p-2 -m-1"
                )}
              >
                <span className="text-xs font-bold text-gray-500 uppercase block mb-1">
                  {formatKey(key)}
                  {keyChange === 'added' && (
                    <span className="ml-2 text-green-600 normal-case">(새 항목)</span>
                  )}
                </span>
                {renderValue(val, prevVal, depth + 1, fieldPath)}
              </div>
            );
          })}
        </div>
      );
    }

    return <span data-field-path={path}>{String(value)}</span>;
  };

  return <>{renderValue(data, previousData, 0, '')}</>;
}

function formatKey(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, str => str.toUpperCase())
    .trim();
}
