import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, ArrowLeft, ShieldCheck } from 'lucide-react';
import { ROUTES } from '../../routes/routes.config';
import { StepProgress } from '../onboarding/StepProgress';
import type { OnboardingStep } from '../../types/types.common';

export interface OnboardingLayoutProps {
  children: React.ReactNode;
  currentStep?: OnboardingStep;
  title: string;
  subtitle?: string;
  accountLabel?: string;
  showProgress?: boolean;
  showBack?: boolean;
  onBack?: () => void;
}

export const OnboardingLayout: React.FC<OnboardingLayoutProps> = ({
  children,
  currentStep,
  title,
  subtitle,
  accountLabel,
  showProgress = true,
  showBack = false,
  onBack,
}) => {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-brand-50/20 to-slate-100 flex flex-col">
      {/* Top Header */}
      <header className="w-full bg-white/90 backdrop-blur-md border-b border-slate-200/80 py-4 px-4 sm:px-8">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link to={ROUTES.HOME} className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center text-white shadow-sm shadow-brand-500/20 group-hover:scale-105 transition-transform">
              <Briefcase className="w-4 h-4" />
            </div>
            <span className="text-xl font-black text-slate-900 group-hover:text-brand-600 transition-colors">
              First <span className="text-brand-600">Job</span>
            </span>
          </Link>

          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 bg-slate-100/80 px-3 py-1.5 rounded-full border border-slate-200/50">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>{accountLabel ?? (currentStep ? 'Seeker account' : 'First Job account')}</span>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-8 sm:py-12 flex flex-col justify-center">
        {/* Step Progress Bar */}
        {currentStep && showProgress && <StepProgress currentStep={currentStep} />}

        {/* Content Box */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xl shadow-slate-200/50 p-6 sm:p-10 fade-in">
          {showBack && (
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-brand-600 transition-colors mb-4 group"
            >
              <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
              <span>Back</span>
            </button>
          )}

          <div className="mb-6">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          {children}
        </div>

        {/* Trust Badges */}
        <p className="text-center text-xs text-slate-400 mt-6">
          By proceeding, you agree to our Terms of Service & Privacy Policy.
        </p>
      </main>
    </div>
  );
};

export default OnboardingLayout;
