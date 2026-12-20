import React from 'react';
import { AlertCircle, LoaderCircle } from 'lucide-react';
import type { ApplicationStatus, CompanyStatus, JobStatus } from '../../types/constant.types';

export const PageHeader: React.FC<{
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}> = ({ eyebrow, title, description, action }) => (
  <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
    <div>
      {eyebrow && <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-600">{eyebrow}</p>}
      <h1 className="mt-1 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">{title}</h1>
      {description && <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">{description}</p>}
    </div>
    {action}
  </div>
);

export const MetricCard: React.FC<{
  label: string;
  value: string | number;
  helper?: string;
  icon: React.ReactNode;
  accent?: string;
}> = ({ label, value, helper, icon, accent = 'bg-brand-50 text-brand-700' }) => (
  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <p className="mt-2 text-3xl font-black tracking-tight text-slate-950">{value}</p>
        {helper && <p className="mt-1 text-xs text-slate-500">{helper}</p>}
      </div>
      <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${accent}`}>{icon}</div>
    </div>
  </div>
);

export const StatusBadge: React.FC<{ status: ApplicationStatus | CompanyStatus | JobStatus }> = ({ status }) => {
  const styles: Record<string, string> = {
    applied: 'bg-blue-50 text-blue-700',
    shortlisted: 'bg-violet-50 text-violet-700',
    interview: 'bg-amber-50 text-amber-700',
    hired: 'bg-emerald-50 text-emerald-700',
    rejected: 'bg-rose-50 text-rose-700',
    withdrawn: 'bg-slate-100 text-slate-600',
    pending: 'bg-amber-50 text-amber-700',
    approved: 'bg-emerald-50 text-emerald-700',
    draft: 'bg-slate-100 text-slate-600',
    closed: 'bg-slate-100 text-slate-600',
  };
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${styles[status] ?? 'bg-slate-100 text-slate-600'}`}>
      {status}
    </span>
  );
};

export const LoadingPanel: React.FC<{ label?: string }> = ({ label = 'Loading workspace…' }) => (
  <div className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white p-12 text-sm font-medium text-slate-500">
    <LoaderCircle className="h-4 w-4 animate-spin" /> {label}
  </div>
);

export const ErrorPanel: React.FC<{ message: string; onRetry: () => void }> = ({ message, onRetry }) => (
  <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-5">
    <div className="flex items-start gap-3">
      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
      <div className="flex-1">
        <p className="font-bold text-rose-900">Couldn’t load this workspace</p>
        <p className="mt-1 text-sm text-rose-800">{message}</p>
        <button onClick={onRetry} className="mt-3 text-sm font-bold text-rose-800 underline underline-offset-2">Try again</button>
      </div>
    </div>
  </div>
);

export const EmptyPanel: React.FC<{ title: string; description?: string }> = ({ title, description }) => (
  <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center">
    <p className="font-semibold text-slate-800">{title}</p>
    {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
  </div>
);

export const formatShortDate = (date: string): string =>
  new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(new Date(date));
