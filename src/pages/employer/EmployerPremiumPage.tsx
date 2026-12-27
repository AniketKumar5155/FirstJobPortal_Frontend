import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, BadgeCheck, BriefcaseBusiness, Check, CircleUserRound, Download, LockKeyhole, Sparkles, UsersRound } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { ErrorPanel, LoadingPanel } from '../../components/dashboard/DashboardUi';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { ROUTES } from '../../routes/routes.config';
import { employerService } from '../../services/platform.service';
import { getErrorMessage } from '../../utils/utils.validation';

type PremiumStatus = { active: boolean; status: string; currentPeriodEnd: string | null };
type PremiumPlan = { id: 'monthly' | 'yearly'; title: string; cadence: string; priceLabel: string; available: boolean };

const perks = [
  { icon: <CircleUserRound className="h-5 w-5" />, title: 'Candidate profiles in one place', body: 'Explore searchable profiles shared by job seekers who have enabled resume discovery.' },
  { icon: <Download className="h-5 w-5" />, title: 'Resume access from the profile', body: 'Open a candidate profile and download their latest resume when they have chosen to share it.' },
  { icon: <LockKeyhole className="h-5 w-5" />, title: 'Built for trusted hiring', body: 'Candidate search is available to approved employers with an active Premium subscription.' },
];

export const EmployerPremiumPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [status, setStatus] = useState<PremiumStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [plans, setPlans] = useState<PremiumPlan[]>([]);

  const refresh = async () => {
    setLoading(true);
    setError('');
      try {
        const [nextStatus, nextPlans] = await Promise.all([employerService.premiumStatus(), employerService.premiumPlans()]);
        setStatus(nextStatus); setPlans(nextPlans);
      }
    catch (requestError) { setError(getErrorMessage(requestError)); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    let active = true;
    const sessionId = searchParams.get('session_id');
    const cancelled = searchParams.get('checkout') === 'cancelled';
    if (cancelled) setNotice('Checkout was cancelled. Your account has not been charged.');
    const load = async () => {
      setLoading(true);
      try {
        const [result, nextPlans] = await Promise.all([
          sessionId ? employerService.confirmPremiumCheckout(sessionId) : employerService.premiumStatus(),
          employerService.premiumPlans(),
        ]);
        if (active) {
          setStatus(result);
          setPlans(nextPlans);
          if (sessionId && result.active) setNotice('Welcome to Premium. Candidate discovery is now unlocked for your company.');
          if (sessionId) setSearchParams({}, { replace: true });
        }
      } catch (requestError) { if (active) setError(getErrorMessage(requestError)); }
      finally { if (active) setLoading(false); }
    };
    void load();
    return () => { active = false; };
  }, []);

  const startCheckout = async (plan: 'monthly' | 'yearly') => {
    setBusy(true);
    setError('');
    try { await employerService.startPremiumCheckout(plan); }
    catch (requestError) { setError(getErrorMessage(requestError)); setBusy(false); }
  };

  return (
    <PortalLayout role="employer">
      <div className="mx-auto max-w-6xl">
        <section className="relative isolate overflow-hidden rounded-[2rem] bg-slate-950 px-6 py-10 text-white shadow-2xl shadow-slate-900/15 sm:px-10 sm:py-14 lg:px-14">
          <div className="absolute -right-20 -top-28 -z-10 h-80 w-80 rounded-full bg-blue-600/35 blur-3xl" />
          <div className="absolute -bottom-36 left-1/3 -z-10 h-80 w-80 rounded-full bg-rose-600/25 blur-3xl" />
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-blue-100">
              <Sparkles className="h-4 w-4 text-rose-300" /> First Job Portal Premium
            </div>
            <h1 className="mt-5 text-4xl font-black tracking-tight sm:text-5xl">Meet the people behind the next great hire.</h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">Discover candidate profiles and access shared resumes directly from the profile, all in your employer workspace.</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              {loading ? <span className="text-sm text-slate-300">Checking your plan…</span> : status?.active ? (
                <span className="inline-flex items-center gap-2 rounded-xl bg-emerald-400/15 px-4 py-3 text-sm font-bold text-emerald-200"><BadgeCheck className="h-5 w-5" /> Premium is active</span>
              ) : (
                <a href="#premium-plans" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-blue-50">Compare plans <ArrowRight className="h-4 w-4" /></a>
              )}
              <Link to={ROUTES.EMPLOYER_CANDIDATES} className="inline-flex min-h-11 items-center rounded-xl border border-white/20 px-4 text-sm font-semibold text-white transition hover:bg-white/10">Explore candidate search</Link>
            </div>
            <p className="mt-4 text-xs text-slate-400">Secure recurring checkout. Plan price and billing terms are shown before payment.</p>
          </div>
          <div className="mt-10 grid max-w-3xl gap-3 sm:grid-cols-3">
            {[['Search', 'Profiles shared by seekers'], ['Review', 'Experience and education'], ['Connect', 'Resume access on profile']].map(([title, caption]) => (
              <div key={title} className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm">
                <p className="text-sm font-bold">{title}</p><p className="mt-1 text-xs text-slate-400">{caption}</p>
              </div>
            ))}
          </div>
        </section>

        {error && <div className="mt-5"><ErrorPanel message={error} onRetry={() => void refresh()} /></div>}
        {notice && <p role="status" className="mt-5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">{notice}</p>}
        {loading && <div className="mt-5"><LoadingPanel label="Loading your Premium status…" /></div>}

        {!loading && !status?.active && <section id="premium-plans" className="mt-8 scroll-mt-24" aria-labelledby="premium-plans-heading">
          <div className="mb-4"><p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">Choose your access</p><h2 id="premium-plans-heading" className="mt-2 text-2xl font-black tracking-tight text-slate-950">Premium plans for your hiring pace</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Each plan unlocks candidate discovery and resume access for profiles that candidates have chosen to share.</p></div>
          <div className="space-y-4">
            {(['monthly', 'yearly'] as const).map((planId) => {
              const plan = plans.find((item) => item.id === planId);
              const isYearly = planId === 'yearly';
              return <article key={planId} className={`relative grid gap-6 overflow-hidden rounded-3xl border bg-white p-5 shadow-sm sm:p-7 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_auto] lg:items-center ${isYearly ? 'border-brand-200 ring-1 ring-brand-100' : 'border-slate-200'}`}>
                <div className={`absolute inset-y-0 left-0 w-1.5 ${isYearly ? 'bg-gradient-to-b from-brand-600 to-rose-500' : 'bg-slate-300'}`} />
                <div className="pl-2"><div className="flex flex-wrap items-center gap-2"><h3 className="text-xl font-black text-slate-950">{plan?.title ?? (isYearly ? 'Yearly' : 'Monthly')} plan</h3>{isYearly && <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-brand-700">Best for ongoing hiring</span>}</div><p className="mt-2 text-sm text-slate-600">{plan?.cadence ?? (isYearly ? 'Billed annually' : 'Billed monthly')}</p><p className="mt-4 text-2xl font-black tracking-tight text-slate-950">{plan?.priceLabel ?? 'Price shown securely at checkout'}</p><p className="mt-1 text-xs text-slate-500">Final billing amount and renewal terms are confirmed securely by Stripe.</p></div>
                <ul className="grid gap-3 text-sm text-slate-700 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">{['Search candidate profiles shared for discovery', 'View education and experience details', 'Access shared resumes from candidate profiles', 'Candidate-controlled sharing and privacy'].map((benefit) => <li key={benefit} className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"/><span>{benefit}</span></li>)}</ul>
                <div className="flex flex-col gap-2 lg:min-w-44"><Button onClick={() => void startCheckout(planId)} isLoading={busy} disabled={!plan?.available} rightIcon={<ArrowRight className="h-4 w-4" />} className={isYearly ? 'bg-brand-600 text-white hover:bg-brand-700' : ''}>{plan?.available ? `Choose ${planId}` : 'Checkout coming soon'}</Button>{!plan?.available && <p className="max-w-48 text-center text-xs leading-5 text-slate-500">This plan is awaiting Stripe test configuration. You can explore the plan details here.</p>}</div>
              </article>;
            })}
          </div>
        </section>}

        <section className="mt-10">
          <div className="mb-5"><p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">A smarter hiring workflow</p><h2 className="mt-2 text-2xl font-black tracking-tight text-slate-950">Everything you need to find a strong match</h2></div>
          <div className="grid gap-4 md:grid-cols-3">
            {perks.map((perk) => <article key={perk.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">{perk.icon}</div><h3 className="mt-4 font-bold text-slate-900">{perk.title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{perk.body}</p></article>)}
          </div>
        </section>

        <section className="mt-8 grid gap-5 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-7">
          <div><div className="flex items-center gap-2"><BriefcaseBusiness className="h-5 w-5 text-brand-700"/><h2 className="font-bold text-slate-950">Your hiring, with a wider view</h2></div><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Premium unlocks candidate discovery for your approved company. Resume access is available on profiles shared by seekers, and seekers can turn discovery off whenever they choose.</p></div>
          <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700"><UsersRound className="h-4 w-4 text-brand-700"/><span>Consent-led candidate profiles</span></div>
        </section>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-100 px-4 py-3 text-xs text-slate-600">
          <span className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-700"/> Manage your subscription through secure checkout.</span>
          {status?.active && status.currentPeriodEnd && <span>Current period ends {new Date(status.currentPeriodEnd).toLocaleDateString()}.</span>}
        </div>
      </div>
    </PortalLayout>
  );
};

export default EmployerPremiumPage;
