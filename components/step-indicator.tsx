'use client';

import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { STRATEGY_SECTIONS } from '@/lib/sections';

interface StepIndicatorProps {
  currentStep: number;
  completedSteps: Set<number>;
  onStepClick: (step: number) => void;
}

export function StepIndicator({ currentStep, completedSteps, onStepClick }: StepIndicatorProps) {
  return (
    <div className="flex flex-col h-full">
      {STRATEGY_SECTIONS.map((section, index) => {
        const stepNumber = index + 1;
        const isCompleted = completedSteps.has(stepNumber);
        const isCurrent = currentStep === stepNumber;
        const isClickable = isCompleted || stepNumber <= currentStep;

        return (
          <div key={section.id} className="flex items-stretch">
            {/* Step Circle and Line */}
            <div className="flex flex-col items-center mr-3">
              <button
                onClick={() => isClickable && onStepClick(stepNumber)}
                disabled={!isClickable}
                className={cn(
                  "w-8 h-8 flex items-center justify-center text-xs font-bold transition-all flex-shrink-0",
                  isCompleted
                    ? "bg-green-500 text-white hover:bg-green-600"
                    : isCurrent
                      ? "bg-[#f37321] text-white ring-2 ring-orange-200"
                      : "bg-gray-200 text-gray-500",
                  isClickable ? "cursor-pointer" : "cursor-not-allowed"
                )}
              >
                {isCompleted ? <Check size={14} /> : stepNumber}
              </button>
              {/* Connector Line */}
              {index < STRATEGY_SECTIONS.length - 1 && (
                <div
                  className={cn(
                    "w-0.5 flex-1 min-h-[24px]",
                    isCompleted ? "bg-green-500" : "bg-gray-200"
                  )}
                />
              )}
            </div>

            {/* Step Info */}
            <button
              onClick={() => isClickable && onStepClick(stepNumber)}
              disabled={!isClickable}
              className={cn(
                "flex-1 text-left pb-4 transition-colors",
                isClickable ? "cursor-pointer" : "cursor-not-allowed"
              )}
            >
              <span
                className={cn(
                  "text-xs font-bold block",
                  isCurrent
                    ? "text-[#f37321]"
                    : isCompleted
                      ? "text-green-600"
                      : "text-gray-400"
                )}
              >
                STEP {stepNumber}
              </span>
              <span
                className={cn(
                  "text-sm font-medium block leading-tight",
                  isCurrent
                    ? "text-gray-900"
                    : isCompleted
                      ? "text-gray-700"
                      : "text-gray-400"
                )}
              >
                {section.title}
              </span>
              {isCurrent && (
                <span className="text-xs text-gray-500 mt-0.5 block">
                  {section.subtitle}
                </span>
              )}
            </button>
          </div>
        );
      })}
    </div>
  );
}
