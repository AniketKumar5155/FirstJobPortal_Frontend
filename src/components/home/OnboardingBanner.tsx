import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ShieldCheck, Zap } from 'lucide-react';
import { ROUTES } from '../../routes/routes.config';
import { Button } from '../common/Button';

export const OnboardingBanner: React.FC = () => {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl bg-gradient-to-r from-brand-900 via-brand-800 to-brand-700 text-white p-8 sm:p-14 overflow-hidden shadow-2xl shadow-brand-900/20">
          {/* Decorative shapes */}
          <div className="absolute right-0 top-0 w-96 h-96 bg-brand-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -left-10 bottom-0 w-80 h-80 bg-blue-400/20 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-brand-500/30 border border-brand-400/30 text-brand-200 text-xs font-semibold mb-4">
              <Zap className="w-3.5 h-3.5" />
              <span>Fast-Track Candidate Onboarding</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
              Build a profile that’s ready for your next opportunity
            </h2>

            <p className="mt-4 text-sm sm:text-base text-brand-100 leading-relaxed">
              Add your education, experience, and resume in a guided flow. Your progress is saved to your seeker account as you go.
            </p>

            <div className="mt-6 flex flex-wrap gap-4 text-xs sm:text-sm text-brand-100">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Designed for job seekers</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-brand-300" />
                <span>Private & Secure</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Profile progress saved</span>
              </div>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <Link to={ROUTES.SIGNUP}>
                <Button
                  size="lg"
                  className="bg-white text-brand-900 hover:bg-brand-50 font-bold px-8 shadow-lg"
                  rightIcon={<ArrowRight className="w-4 h-4 text-brand-900" />}
                >
                  Start Your Profile Now
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default OnboardingBanner;
