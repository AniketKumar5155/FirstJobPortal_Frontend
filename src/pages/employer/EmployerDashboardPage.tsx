import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BriefcaseBusiness, Building2, FileCheck2, Users, Sparkles } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { EmptyPanel, ErrorPanel, LoadingPanel, MetricCard, PageHeader, StatusBadge, formatShortDate } from '../../components/dashboard/DashboardUi';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { employerService } from '../../services/platform.service';
import { companyProfileSchema } from '../../schema/platform.schema';
import type { EmployerDashboard } from '../../types/types.platform';
import { ROUTES } from '../../routes/routes.config';
import { getErrorMessage } from '../../utils/utils.validation';

export const EmployerDashboardPage: React.FC = () => {
  const [data, setData] = useState<EmployerDashboard | null>(null);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    employerService.dashboard().then((result) => { if (active) setData(result); })
      .catch((requestError: unknown) => { if (active) setError(getErrorMessage(requestError)); });
    return () => { active = false; };
  }, [reload]);

  return (
    <PortalLayout role="employer">
      {error && !data ? <ErrorPanel message={error} onRetry={() => { setError(''); setReload((count) => count + 1); }} /> : null}
      {!data && !error ? <LoadingPanel label="Loading your company workspace…" /> : null}
      {data && (
        <>
          <PageHeader
            eyebrow="Employer workspace"
            title={data.company.name}
            description="Manage your company presence, published openings, and incoming applications."
            action={<Link to={ROUTES.EMPLOYER_JOBS}><Button rightIcon={<ArrowRight className="h-4 w-4" />}>Manage jobs</Button></Link>}
          />
          {data.company.status !== 'approved' && (
            <section className={`mb-6 rounded-2xl border p-5 ${data.company.status === 'rejected' ? 'border-rose-200 bg-rose-50' : 'border-amber-200 bg-amber-50'}`}>
              <div className="flex items-start gap-3">
                <Building2 className={`mt-0.5 h-5 w-5 ${data.company.status === 'rejected' ? 'text-rose-700' : 'text-amber-700'}`} />
                <div>
                  <p className="font-bold capitalize text-slate-900">Company {data.company.status} review</p>
                  <p className="mt-1 text-sm text-slate-600">{data.company.reviewNote ?? 'You can create drafts now. Job publishing is enabled after company approval.'}</p>
                  {data.company.status === 'rejected' && <p className="mt-2 text-xs font-medium text-slate-600">Update the company details in the review form below and resubmit for approval.</p>}
                </div>
              </div>
            </section>
          )}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="All job posts" value={data.metrics.jobs} helper="Drafts and published roles" icon={<BriefcaseBusiness className="h-5 w-5" />} />
            <MetricCard label="Published" value={data.metrics.publishedJobs} helper="Visible to seekers" icon={<Building2 className="h-5 w-5" />} accent="bg-emerald-50 text-emerald-700" />
            <MetricCard label="Awaiting review" value={data.metrics.awaitingReview} helper="Submitted to platform admins" icon={<FileCheck2 className="h-5 w-5" />} accent="bg-amber-50 text-amber-700" />
            <MetricCard label="Applications" value={data.metrics.applications} helper={`${data.metrics.newApplications} new`} icon={<Users className="h-5 w-5" />} accent="bg-violet-50 text-violet-700" />
          </div>
          <section className="mt-6 overflow-hidden rounded-2xl border border-blue-200 bg-gradient-to-r from-slate-950 via-blue-950 to-rose-950 p-5 text-white sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-6">
            <div className="flex items-start gap-3"><div className="rounded-xl bg-white/10 p-2.5 text-rose-200"><Sparkles className="h-5 w-5" /></div><div><p className="text-xs font-bold uppercase tracking-[0.15em] text-blue-200">First Job Portal Premium</p><h2 className="mt-1 text-lg font-black">Find your next great hire</h2><p className="mt-1 max-w-xl text-sm text-slate-300">Unlock candidate discovery and resume access from seeker profiles shared for hiring.</p></div></div>
            <Link to={ROUTES.EMPLOYER_PREMIUM} className="mt-4 inline-flex shrink-0 sm:mt-0"><Button variant="outline" rightIcon={<ArrowRight className="h-4 w-4" />} className="border-white/30 bg-white text-slate-950 hover:bg-blue-50">Explore Premium</Button></Link>
          </section>
          <div className="mt-8 grid gap-6 xl:grid-cols-[1.2fr_1fr]">
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="mb-5 flex items-center justify-between"><div><h2 className="font-bold">Your jobs</h2><p className="mt-1 text-xs text-slate-500">Hiring pipeline by opening</p></div><Link className="text-xs font-bold text-brand-700 hover:underline" to={ROUTES.EMPLOYER_JOBS}>All jobs</Link></div>
              {data.jobs.length === 0 ? <EmptyPanel title="No job posts yet" description="Create your first draft or send an opening for review." /> : (
                <div className="divide-y divide-slate-100">
                  {data.jobs.map((job) => (
                    <div key={job.id} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                      <div className="min-w-0"><p className="truncate text-sm font-bold text-slate-900">{job.title}</p><p className="mt-1 text-xs text-slate-500">{job.applicationCount ?? 0} applications · {job.location}</p></div>
                      <StatusBadge status={job.status} />
                    </div>
                  ))}
                </div>
              )}
            </section>
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="mb-5 flex items-center justify-between"><div><h2 className="font-bold">Recent applicants</h2><p className="mt-1 text-xs text-slate-500">Latest candidate activity</p></div><Link className="text-xs font-bold text-brand-700 hover:underline" to={ROUTES.EMPLOYER_APPLICATIONS}>Review inbox</Link></div>
              {data.recentApplications.length === 0 ? <EmptyPanel title="No applications yet" description="New candidate applications will appear here." /> : (
                <div className="divide-y divide-slate-100">
                  {data.recentApplications.slice(0, 6).map((application) => (
                    <div key={application.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                      <div className="min-w-0"><p className="truncate text-sm font-bold text-slate-900">{application.seekerName || application.seekerEmail}</p><p className="mt-1 truncate text-xs text-slate-500">{application.jobTitle} · {formatShortDate(application.appliedAt)}</p></div>
                      <StatusBadge status={application.status} />
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
          <CompanyProfileForm company={data.company} onSaved={() => setReload((count) => count + 1)} />
        </>
      )}
    </PortalLayout>
  );
};

const CompanyProfileForm: React.FC<{
  company: EmployerDashboard['company'];
  onSaved: () => void;
}> = ({ company, onSaved }) => {
  const [form, setForm] = useState({
    name: company.name,
    website: company.website ?? '',
    industry: company.industry ?? '',
    description: company.description ?? '',
    location: company.location ?? '',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = companyProfileSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please check the company details');
      return;
    }
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const response = await employerService.saveCompanyProfile(parsed.data);
      setMessage(response.message);
      onSaved();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="mb-5"><h2 className="font-bold">Company profile</h2><p className="mt-1 text-xs text-slate-500">Keep company details up to date. Changes are sent for review.</p></div>
      {message && <p role="status" className="mb-3 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}
      {error && <p role="alert" className="mb-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={(event) => void save(event)}>
        {([
          ['name', 'Company name'],
          ['website', 'Website'],
          ['industry', 'Industry'],
          ['location', 'Location'],
        ] as const).map(([field, label]) => (
          <label key={field} className="text-xs font-bold text-slate-700">{label}
            <input className="mt-1.5 block w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-normal" value={form[field]} onChange={(event) => setForm((current) => ({ ...current, [field]: event.target.value }))} />
          </label>
        ))}
        <label className="text-xs font-bold text-slate-700 sm:col-span-2">Company description
          <textarea rows={3} className="mt-1.5 block w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-normal" value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} />
        </label>
        <div className="sm:col-span-2"><Button type="submit" isLoading={saving}>Save company details</Button></div>
      </form>
    </section>
  );
};

export default EmployerDashboardPage;
