'use client';

import { Check } from 'lucide-react';

interface VismeProgressBarProps {
  currentStep: number;
  totalSteps: number;
  stepLabels: string[];
  onStepClick?: (step: number) => void;
}

export default function VismeProgressBar({
  currentStep,
  totalSteps,
  stepLabels,
  onStepClick,
}: VismeProgressBarProps) {
  const progressPercent = ((currentStep - 1) / (totalSteps - 1)) * 100;

  return (
    <div className="w-full mb-6">
      {/* Step Numbers & Labels */}
      <div className="flex items-center justify-between mb-3 relative">
        {/* Background track line */}
        <div className="absolute left-4 right-4 top-1/2 -translate-y-1/2 h-0.5 bg-slate-800 -z-0" />
        {/* Active progress fill */}
        <div
          className="absolute left-4 top-1/2 -translate-y-1/2 h-0.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400 transition-all duration-500 -z-0"
          style={{ width: `calc(${progressPercent}% * 0.85)` }}
        />

        {stepLabels.map((label, idx) => {
          const stepNum = idx + 1;
          const isDone = stepNum < currentStep;
          const isCurrent = stepNum === currentStep;

          return (
            <button
              key={label}
              type="button"
              disabled={stepNum > currentStep && !onStepClick}
              onClick={() => onStepClick && onStepClick(stepNum)}
              className="group flex flex-col items-center relative z-10 focus:outline-none"
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                  isDone
                    ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30'
                    : isCurrent
                    ? 'bg-gradient-to-tr from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/40 ring-4 ring-indigo-500/20 scale-110'
                    : 'bg-slate-800 text-slate-400 border border-white/10'
                }`}
              >
                {isDone ? <Check className="w-4 h-4 stroke-[3]" /> : stepNum}
              </div>
              <span
                className={`text-[11px] font-semibold mt-1.5 transition-colors hidden sm:block ${
                  isCurrent ? 'text-indigo-300' : isDone ? 'text-slate-300' : 'text-slate-500'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
