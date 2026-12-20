import React from 'react';
import { Check } from 'lucide-react';
import type { OnboardingStep } from '../../types/types.common';

export interface StepProgressProps {
  currentStep: OnboardingStep;
}

interface StepItem {
  key: OnboardingStep;
  label: string;
  number: number;
}

const STEPS: StepItem[] = [
  { key: 'signup', label: 'Account', number: 1 },
  { key: 'otp', label: 'Verify OTP', number: 2 },
  { key: 'profile', label: 'Full Name', number: 3 },
  { key: 'education', label: 'Education', number: 4 },
  { key: 'experience-check', label: 'Experience', number: 5 },
  { key: 'resume', label: 'Resume', number: 6 },
];

export const StepProgress: React.FC<StepProgressProps> = ({ currentStep }) => {
  // Normalize step index: experience-details shares index with experience-check
  const getStepIndex = (step: OnboardingStep): number => {
    switch (step) {
      case 'signup':
        return 0;
      case 'otp':
        return 1;
      case 'profile':
        return 2;
      case 'education':
        return 3;
      case 'experience-check':
      case 'experience-details':
        return 4;
      case 'resume':
        return 5;
      case 'complete':
        return 6;
      default:
        return 0;
    }
  };

  const currentIndex = getStepIndex(currentStep);
  const progressPercent = Math.min(100, Math.round(((currentIndex + 1) / STEPS.length) * 100));

  return (
    <div className="w-full mb-8">
      {/* Progress percentage bar */}
      <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-2">
        <span>Step {Math.min(STEPS.length, currentIndex + 1)} of {STEPS.length}</span>
        <span className="text-brand-600 font-bold">{progressPercent}% Completed</span>
      </div>
      <div className="w-full h-2 bg-slate-200/80 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-brand-600 to-brand-400 transition-all duration-500 ease-out rounded-full"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Step dots for larger screens */}
      <div className="hidden sm:flex items-center justify-between mt-4">
        {STEPS.map((step, idx) => {
          const isDone = idx < currentIndex;
          const isCurrent = idx === currentIndex;

          return (
            <div key={step.key} className="flex flex-col items-center flex-1">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  isDone
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : isCurrent
                    ? 'bg-brand-600 text-white ring-4 ring-brand-100 shadow-sm'
                    : 'bg-slate-100 text-slate-400 border border-slate-200'
                }`}
              >
                {isDone ? <Check className="w-4 h-4 stroke-[3]" /> : step.number}
              </div>
              <span
                className={`text-[11px] font-medium mt-1.5 transition-colors ${
                  isCurrent
                    ? 'text-brand-700 font-semibold'
                    : isDone
                    ? 'text-slate-700'
                    : 'text-slate-400'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StepProgress;
