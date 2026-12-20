import React, { useEffect, useState } from 'react';
import { Pencil, Plus, X } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { EmptyPanel, ErrorPanel, LoadingPanel, PageHeader, StatusBadge } from '../../components/dashboard/DashboardUi';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { jobInputSchema } from '../../schema/platform.schema';
import { employerService } from '../../services/platform.service';
import { EMPLOYMENT_TYPES, WORK_MODES } from '../../types/constant.types';
import type { EmploymentType, WorkMode } from '../../types/constant.types';
import type { EmployerJobsResponse, JobInput, JobRecord } from '../../types/types.platform';
import { getErrorMessage } from '../../utils/utils.validation';

const EMPTY_JOB: JobInput = {
  title: '',
  description: '',
  location: '',
  employmentType: 'full-time',
  workMode: 'onsite',
  experienceMin: 0,
  experienceMax: null,
  salaryMin: null,
  salaryMax: null,
  status: 'draft',
};

const numberOrNull = (value: string): number | null => value === '' ? null : Number(value);

export const EmployerJobsPage: React.FC = () => {
  const [data, setData] = useState<EmployerJobsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [reload, setReload] = useState(0);
  const [editingJob, setEditingJob] = useState<JobRecord | null>(null);
  const [form, setForm] = useState<JobInput>(EMPTY_JOB);
  const [editorOpen, setEditorOpen] = useState(false);

  useEffect(() => {
    let active = true;
    employerService.jobs().then((result) => { if (active) setData(result); })
      .catch((requestError: unknown) => { if (active) setError(getErrorMessage(requestError)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [reload]);

  const startCreate = () => {
    setEditingJob(null);
    setForm(EMPTY_JOB);
    setEditorOpen(true);
    setError('');
    setMessage('');
  };

  const startEdit = (job: JobRecord) => {
    setEditingJob(job);
    setEditorOpen(true);
    setForm({
      title: job.title,
      description: job.description,
      location: job.location,
      employmentType: job.employmentType,
      workMode: job.workMode,
      experienceMin: job.experienceMin,
      experienceMax: job.experienceMax,
      salaryMin: job.salaryMin,
      salaryMax: job.salaryMax,
      status: job.status === 'draft' ? 'draft' : 'pending',
    });
    setError('');
    setMessage('');
  };

  const save = async (status: JobInput['status']) => {
    const parsed = jobInputSchema.safeParse({ ...form, status });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please check the job details');
      return;
    }
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const response = editingJob
        ? await employerService.updateJob(editingJob.id, parsed.data)
        : await employerService.createJob(parsed.data);
      setMessage(response.message);
      setEditingJob(null);
      setEditorOpen(false);
      setReload((count) => count + 1);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  };

  const closeJob = async (job: JobRecord) => {
    setBusy(true);
    setError('');
    try {
      const response = await employerService.closeJob(job.id);
      setMessage(response.message);
      setReload((count) => count + 1);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  };

  return (
    <PortalLayout role="employer">
      <PageHeader
        eyebrow="Hiring"
        title="Manage jobs"
        description="Create openings, save drafts, submit listings for review, and close filled roles."
        action={<Button onClick={startCreate} leftIcon={<Plus className="h-4 w-4" />}>New job</Button>}
      />
      {message && <div role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{message}</div>}
      {error && !loading && <div className="mb-5"><ErrorPanel message={error} onRetry={() => { setError(''); setLoading(true); setReload((count) => count + 1); }} /></div>}

      {editorOpen && (
        <JobEditor
          form={form}
          busy={busy}
          companyApproved={data?.companyStatus === 'approved'}
          editing={Boolean(editingJob)}
          onClose={() => { setEditingJob(null); setForm(EMPTY_JOB); setEditorOpen(false); setError(''); }}
          onChange={setForm}
          onSave={save}
          error={error}
        />
      )}

      {loading ? <LoadingPanel label="Loading your job posts…" /> : !data ? null : data.jobs.length === 0 ? (
        <EmptyPanel title="No jobs posted yet" description="Create a draft or submit a new opening for review." />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="hidden grid-cols-[minmax(0,1.5fr)_130px_120px_160px] gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 md:grid">
            <span>Role</span><span>Status</span><span>Applications</span><span>Actions</span>
          </div>
          {data.jobs.map((job) => (
            <div key={job.id} className="grid gap-3 border-b border-slate-100 p-5 last:border-0 md:grid-cols-[minmax(0,1.5fr)_130px_120px_160px] md:items-center md:gap-4">
              <div className="min-w-0">
                <p className="font-bold text-slate-900">{job.title}</p>
                <p className="mt-1 text-xs text-slate-500">{job.location} · {job.employmentType} · {job.workMode}</p>
                {job.reviewNote && <p className="mt-2 text-xs text-rose-700">Review note: {job.reviewNote}</p>}
              </div>
              <div><StatusBadge status={job.status} /></div>
              <p className="text-sm text-slate-600">{job.applicationCount ?? 0} applications {job.newApplicationCount ? `· ${job.newApplicationCount} new` : ''}</p>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => startEdit(job)} leftIcon={<Pencil className="h-3.5 w-3.5" />}>Edit</Button>
                {job.status === 'approved' && <Button size="sm" variant="ghost" disabled={busy} onClick={() => void closeJob(job)}>Close</Button>}
              </div>
            </div>
          ))}
        </div>
      )}
    </PortalLayout>
  );
};

const JobEditor: React.FC<{
  form: JobInput;
  busy: boolean;
  companyApproved: boolean;
  editing: boolean;
  error: string;
  onClose: () => void;
  onChange: React.Dispatch<React.SetStateAction<JobInput>>;
  onSave: (status: JobInput['status']) => Promise<void>;
}> = ({ form, busy, companyApproved, editing, error, onClose, onChange, onSave }) => (
  <section className="mb-6 rounded-2xl border border-brand-100 bg-white p-5 shadow-sm">
    <div className="mb-5 flex items-start justify-between gap-4">
      <div><h2 className="text-lg font-bold text-slate-900">{editing ? 'Edit job' : 'Create a job'}</h2><p className="mt-1 text-sm text-slate-500">A clear description helps candidates understand the work and requirements.</p></div>
      <button onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-800" aria-label="Close job editor"><X className="h-4 w-4" /></button>
    </div>
    {error && <p role="alert" className="mb-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
    {!companyApproved && <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">You can save drafts. Company approval is required before submitting a job for review.</p>}
    <form className="grid gap-4 sm:grid-cols-2" onSubmit={(event) => { event.preventDefault(); void onSave('pending'); }}>
      <Field label="Job title"><input required minLength={3} maxLength={200} value={form.title} onChange={(event) => onChange((current) => ({ ...current, title: event.target.value }))} /></Field>
      <Field label="Location"><input required value={form.location} onChange={(event) => onChange((current) => ({ ...current, location: event.target.value }))} placeholder="City, state, or Remote" /></Field>
      <Field label="Employment type"><select value={form.employmentType} onChange={(event) => onChange((current) => ({ ...current, employmentType: event.target.value as EmploymentType }))}>{EMPLOYMENT_TYPES.map((type) => <option value={type} key={type}>{type}</option>)}</select></Field>
      <Field label="Work mode"><select value={form.workMode} onChange={(event) => onChange((current) => ({ ...current, workMode: event.target.value as WorkMode }))}>{WORK_MODES.map((mode) => <option value={mode} key={mode}>{mode}</option>)}</select></Field>
      <Field label="Minimum experience (years)"><input type="number" min="0" max="60" step="0.5" value={form.experienceMin} onChange={(event) => onChange((current) => ({ ...current, experienceMin: Number(event.target.value) }))} /></Field>
      <Field label="Maximum experience (years)"><input type="number" min="0" max="60" step="0.5" value={form.experienceMax ?? ''} onChange={(event) => onChange((current) => ({ ...current, experienceMax: numberOrNull(event.target.value) }))} placeholder="No maximum" /></Field>
      <Field label="Minimum annual salary (INR)"><input type="number" min="0" step="1000" value={form.salaryMin ?? ''} onChange={(event) => onChange((current) => ({ ...current, salaryMin: numberOrNull(event.target.value) }))} placeholder="Optional" /></Field>
      <Field label="Maximum annual salary (INR)"><input type="number" min="0" step="1000" value={form.salaryMax ?? ''} onChange={(event) => onChange((current) => ({ ...current, salaryMax: numberOrNull(event.target.value) }))} placeholder="Optional" /></Field>
      <Field label="Job description" className="sm:col-span-2"><textarea required minLength={30} rows={6} value={form.description} onChange={(event) => onChange((current) => ({ ...current, description: event.target.value }))} placeholder="Responsibilities, qualifications, benefits, and what success looks like…" /></Field>
      <div className="flex flex-wrap gap-2 sm:col-span-2">
        <Button type="button" variant="outline" isLoading={busy} onClick={() => void onSave('draft')}>Save draft</Button>
        <Button type="submit" isLoading={busy} disabled={!companyApproved}>Submit for review</Button>
        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
      </div>
    </form>
  </section>
);

const Field: React.FC<{ label: string; children: React.ReactNode; className?: string }> = ({ label, children, className = '' }) => (
  <label className={`block text-xs font-bold text-slate-700 ${className}`}>
    {label}
    {React.cloneElement(children as React.ReactElement<{ className?: string }>, {
      className: 'mt-1.5 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100',
    })}
  </label>
);

export default EmployerJobsPage;
