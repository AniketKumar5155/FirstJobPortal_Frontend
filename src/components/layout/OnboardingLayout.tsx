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
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
          <Link to={ROUTES.HOME} className="flex min-w-0 items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-slate-950 via-brand-700 to-accent-600 flex items-center justify-center text-white shadow-sm shadow-brand-500/20 group-hover:scale-105 transition-transform">
              <Briefcase className="w-4 h-4" />
            </div>
            <span className="whitespace-nowrap text-base font-black text-slate-900 transition-colors group-hover:text-brand-600 sm:text-xl">
              First <span className="text-brand-600">Job</span> <span className="text-accent-600">Portal</span>
            </span>
          </Link>

          <div className="flex min-w-0 max-w-[52%] items-center gap-2 rounded-full border border-slate-200/50 bg-slate-100/80 px-2.5 py-1.5 text-xs font-medium text-slate-500 sm:max-w-none sm:px-3">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
            <span className="truncate">{accountLabel ?? (currentStep ? 'Seeker account' : 'First Job Portal account')}</span>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-4 py-6 sm:py-12">
        {/* Step Progress Bar */}
        {currentStep && showProgress && <StepProgress currentStep={currentStep} />}

        {/* Content Box */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-xl shadow-slate-200/50 fade-in sm:p-10">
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
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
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
          By proceeding, you agree to our{' '}
          <Link to={ROUTES.TERMS} className="text-brand-700 hover:underline">Terms of Use</Link>
          {' '}and{' '}
          <Link to={ROUTES.PRIVACY_POLICY} className="text-brand-700 hover:underline">Privacy Policy</Link>.
        </p>
      </main>
    </div>
  );
};

export default OnboardingLayout;
