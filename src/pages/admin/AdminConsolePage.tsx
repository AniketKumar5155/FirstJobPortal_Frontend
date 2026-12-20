import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { EmptyPanel, ErrorPanel, LoadingPanel, PageHeader, StatusBadge, formatShortDate } from '../../components/dashboard/DashboardUi';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { createAdminSchema } from '../../schema/platform.schema';
import { adminService } from '../../services/platform.service';
import { COMPANY_STATUSES, JOB_STATUSES, USER_ROLES } from '../../types/constant.types';
import { APPLICATION_STATUSES } from '../../types/constant.types';
import type { ApplicationStatus, CompanyStatus, JobStatus } from '../../types/constant.types';
import type { CompanyRecord, JobRecord, AdminUserRecord, AuditRecord } from '../../types/types.platform';
import { useStore } from '../../store/useStore';
import { getErrorMessage } from '../../utils/utils.validation';

const TABS = ['users', 'companies', 'jobs', 'applications', 'activity'] as const;
type AdminTab = (typeof TABS)[number];

export const AdminConsolePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = (TABS.includes(searchParams.get('tab') as AdminTab) ? searchParams.get('tab') : 'users') as AdminTab;
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [companies, setCompanies] = useState<CompanyRecord[]>([]);
  const [jobs, setJobs] = useState<JobRecord[]>([]);
  const [applications, setApplications] = useState<Awaited<ReturnType<typeof adminService.applications>>>([]);
  const [activity, setActivity] = useState<AuditRecord[]>([]);
  const [userPage, setUserPage] = useState(1);
  const [jobPage, setJobPage] = useState(1);
  const [userCount, setUserCount] = useState(0);
  const [jobCount, setJobCount] = useState(0);
  const [userPageSize, setUserPageSize] = useState(25);
  const [jobPageSize, setJobPageSize] = useState(25);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [reload, setReload] = useState(0);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [userStatusFilter, setUserStatusFilter] = useState('');
  const [jobStatusFilter, setJobStatusFilter] = useState('');
  const [companyStatusFilter, setCompanyStatusFilter] = useState('');
  const [applicationStatusFilter, setApplicationStatusFilter] = useState('');
  const { userRole, authUserId } = useStore();
  const isSuperadmin = userRole === 'superadmin';

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    const request = async () => {
      try {
        if (tab === 'users') {
          const result = await adminService.users({
            search: search || undefined,
            role: roleFilter ? roleFilter as typeof USER_ROLES[number] : undefined,
            status: userStatusFilter ? userStatusFilter as 'active' | 'inactive' : undefined,
            page: userPage,
          });
          if (active) {
            setUsers(result.items);
            setUserCount(result.total);
            setUserPageSize(result.pageSize);
          }
        } else if (tab === 'companies') {
          const result = await adminService.companies({
            search: search || undefined,
            status: companyStatusFilter ? companyStatusFilter as CompanyStatus : undefined,
          });
          if (active) setCompanies(result);
        } else if (tab === 'jobs') {
          const result = await adminService.jobs({
            search: search || undefined,
            status: jobStatusFilter ? jobStatusFilter as JobStatus : undefined,
            page: jobPage,
          });
          if (active) {
            setJobs(result.items);
            setJobCount(result.total);
            setJobPageSize(result.pageSize);
          }
        } else if (tab === 'applications') {
          const result = await adminService.applications({
            search: search || undefined,
            status: applicationStatusFilter ? applicationStatusFilter as ApplicationStatus : undefined,
          });
          if (active) setApplications(result);
        } else {
          const result = await adminService.activity();
          if (active) setActivity(result);
        }
      } catch (requestError) {
        if (active) setError(getErrorMessage(requestError));
      } finally {
        if (active) setLoading(false);
      }
    };
    void request();
    return () => { active = false; };
  }, [tab, reload, userPage, jobPage]);

  const runAction = async (action: () => Promise<{ message: string }>) => {
    setError('');
    setMessage('');
    try {
      const result = await action();
      setMessage(result.message);
      setReload((count) => count + 1);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  };

  return (
    <PortalLayout role={userRole === 'superadmin' ? 'superadmin' : 'admin'}>
      <PageHeader eyebrow="Administration" title="Operations console" description="Manage accounts, verify employer companies, moderate job listings, review application activity, and inspect the audit trail." />
      {message && <div role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{message}</div>}
      {error && <div className="mb-4"><ErrorPanel message={error} onRetry={() => setReload((count) => count + 1)} /></div>}
      <div className="mb-5 flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1">
        {TABS.map((item) => (
          <button key={item} onClick={() => { setSearchParams(item === 'users' ? {} : { tab: item }); setError(''); }} className={`shrink-0 rounded-lg px-4 py-2 text-sm font-bold capitalize ${tab === item ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-50'}`}>{item}</button>
        ))}
      </div>
      {tab !== 'activity' && (
        <form className="mb-5 flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:flex-wrap" onSubmit={(event) => { event.preventDefault(); setUserPage(1); setJobPage(1); setReload((count) => count + 1); }}>
          <input className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm sm:min-w-52" placeholder={`Search ${tab}…`} value={search} onChange={(event) => setSearch(event.target.value)} />
          {tab === 'users' && <>
            <select className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm" value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}>
              <option value="">All roles</option>{USER_ROLES.filter((role) => isSuperadmin || role !== 'superadmin').map((role) => <option key={role} value={role}>{role}</option>)}
            </select>
            <select className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm" value={userStatusFilter} onChange={(event) => setUserStatusFilter(event.target.value)}><option value="">All accounts</option><option value="active">Active</option><option value="inactive">Inactive</option></select>
          </>}
          {tab === 'companies' && <select className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm" value={companyStatusFilter} onChange={(event) => setCompanyStatusFilter(event.target.value)}><option value="">All companies</option>{COMPANY_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}</select>}
          {tab === 'jobs' && <select className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm" value={jobStatusFilter} onChange={(event) => setJobStatusFilter(event.target.value)}><option value="">All jobs</option>{JOB_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}</select>}
          {tab === 'applications' && <select className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm" value={applicationStatusFilter} onChange={(event) => setApplicationStatusFilter(event.target.value)}><option value="">All stages</option>{APPLICATION_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}</select>}
          <Button type="submit" variant="outline">Apply filters</Button>
        </form>
      )}
      {tab === 'users' && isSuperadmin && <AdminCreateForm onCreated={(createdMessage) => { setMessage(createdMessage); setReload((count) => count + 1); }} onError={setError} />}
      {loading ? <LoadingPanel label={`Loading ${tab}…`} /> : (
        <>
          {tab === 'users' && <UsersTable users={users} actorId={authUserId} isSuperadmin={isSuperadmin} onToggle={(user) => void runAction(() => adminService.setUserActive(user.id, !user.isActive))} />}
          {tab === 'companies' && <CompaniesTable companies={companies} onReview={(company, status, reviewNote) => void runAction(() => adminService.reviewCompany(company.id, status, reviewNote))} />}
          {tab === 'jobs' && <JobsTable jobs={jobs} onReview={(job, status, reviewNote) => void runAction(() => adminService.reviewJob(job.id, status, reviewNote))} />}
          {tab === 'applications' && <ApplicationsTable applications={applications} />}
          {tab === 'activity' && <ActivityTable activity={activity} />}
          {tab === 'users' && <PaginationControls page={userPage} pageSize={userPageSize} total={userCount} onChange={setUserPage} />}
          {tab === 'jobs' && <PaginationControls page={jobPage} pageSize={jobPageSize} total={jobCount} onChange={setJobPage} />}
        </>
      )}
    </PortalLayout>
  );
};

const AdminCreateForm: React.FC<{
  onCreated: (message: string) => void;
  onError: (message: string) => void;
}> = ({ onCreated, onError }) => {
  const [form, setForm] = useState({ fullName: '', email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = createAdminSchema.safeParse(form);
    if (!parsed.success) {
      onError(parsed.error.issues[0]?.message ?? 'Check the admin details');
      return;
    }
    setBusy(true);
    onError('');
    try {
      const response = await adminService.createAdmin(parsed.data);
      setForm({ fullName: '', email: '', password: '' });
      onCreated(response.message);
    } catch (error) {
      onError(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };
  return (
    <form className="mb-5 grid gap-3 rounded-2xl border border-violet-200 bg-violet-50/70 p-4 md:grid-cols-[1fr_1fr_1fr_auto]" onSubmit={(event) => void submit(event)}>
      <input required minLength={2} className="rounded-xl border border-violet-200 bg-white px-3 py-2.5 text-sm" placeholder="Admin full name" value={form.fullName} onChange={(event) => setForm((current) => ({ ...current, fullName: event.target.value }))} />
      <input required type="email" className="rounded-xl border border-violet-200 bg-white px-3 py-2.5 text-sm" placeholder="Admin email" value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} />
      <input required type="password" minLength={8} maxLength={50} className="rounded-xl border border-violet-200 bg-white px-3 py-2.5 text-sm" placeholder="Temporary password" value={form.password} onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))} />
      <Button type="submit" isLoading={busy}>Create admin</Button>
    </form>
  );
};

const UsersTable: React.FC<{
  users: AdminUserRecord[];
  actorId: string | null;
  isSuperadmin: boolean;
  onToggle: (user: AdminUserRecord) => void;
}> = ({ users, actorId, isSuperadmin, onToggle }) => (
  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
    <div className="hidden grid-cols-[minmax(0,1.3fr)_110px_minmax(0,1fr)_120px_140px] gap-3 border-b bg-slate-50 px-5 py-3 text-[11px] font-bold uppercase tracking-wide text-slate-500 lg:grid"><span>Account</span><span>Role</span><span>Company</span><span>Verification</span><span>Access</span></div>
    {users.length === 0 ? <EmptyPanel title="No accounts found" /> : users.map((user) => {
      const canChange = user.id !== Number(actorId) && user.role !== 'superadmin' && (user.role !== 'admin' || isSuperadmin);
      return <div key={user.id} className="grid gap-2 border-b border-slate-100 px-5 py-4 last:border-0 lg:grid-cols-[minmax(0,1.3fr)_110px_minmax(0,1fr)_120px_140px] lg:items-center lg:gap-3">
        <div className="min-w-0"><p className="text-sm font-bold text-slate-900">{user.fullName || 'Name not provided'}</p><p className="mt-1 break-all text-xs text-slate-500 sm:break-normal">{user.email}</p></div>
        <span className="text-xs font-semibold capitalize text-slate-600">{user.role}</span>
        <span className="text-xs text-slate-600">{user.companyName || '—'}</span>
        <span className={`text-xs font-semibold ${user.isVerified ? 'text-emerald-700' : 'text-amber-700'}`}>{user.isVerified ? 'Verified' : 'Unverified'}</span>
        <div className="flex items-center gap-2"><span className={`text-xs font-semibold ${user.isActive ? 'text-emerald-700' : 'text-rose-700'}`}>{user.isActive ? 'Active' : 'Inactive'}</span>{canChange && <Button size="sm" variant={user.isActive ? 'outline' : 'primary'} onClick={() => onToggle(user)}>{user.isActive ? 'Deactivate' : 'Activate'}</Button>}</div>
      </div>;
    })}
  </div>
);

const PaginationControls: React.FC<{
  page: number;
  pageSize: number;
  total: number;
  onChange: (page: number) => void;
}> = ({ page, pageSize, total, onChange }) => {
  const totalPages = Math.ceil(total / pageSize);
  if (totalPages <= 1) return null;
  return (
    <div className="mt-4 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-slate-500">Page {page} of {totalPages} · {total} accounts/listings</p>
      <div className="flex gap-2">
        <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</Button>
        <Button size="sm" variant="outline" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>Next</Button>
      </div>
    </div>
  );
};

const CompaniesTable: React.FC<{
  companies: CompanyRecord[];
  onReview: (company: CompanyRecord, status: 'approved' | 'rejected', reviewNote?: string) => void;
}> = ({ companies, onReview }) => {
  const [reviewNotes, setReviewNotes] = useState<Record<number, string>>({});
  return (
    <div className="space-y-3">
      {companies.length === 0 ? <EmptyPanel title="No companies match this view" /> : companies.map((company) => (
        <article key={company.id} className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div><div className="flex items-center gap-2"><h2 className="font-bold text-slate-900">{company.name}</h2><StatusBadge status={company.status} /></div><p className="mt-1 text-sm text-slate-600">{company.industry || 'Industry not listed'} · {company.location || 'Location not listed'}</p><p className="mt-1 text-xs text-slate-500">Owner: {company.ownerName || company.ownerEmail} · Submitted {formatShortDate(company.createdAt)}</p>{company.website && <a className="mt-2 inline-block text-xs font-semibold text-brand-700 hover:underline" href={company.website} target="_blank" rel="noreferrer">{company.website}</a>}</div>
            <div className="flex gap-2">{company.status !== 'approved' && <Button size="sm" onClick={() => onReview(company, 'approved', reviewNotes[company.id])}>Approve</Button>}{company.status !== 'rejected' && <Button size="sm" variant="outline" onClick={() => onReview(company, 'rejected', reviewNotes[company.id])}>Reject</Button>}</div>
          </div>
          {company.description && <p className="mt-4 whitespace-pre-line text-sm leading-6 text-slate-600">{company.description}</p>}
          <input className="mt-4 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" maxLength={1000} aria-label={`Review note for ${company.name}`} placeholder="Optional note for this review" value={reviewNotes[company.id] ?? ''} onChange={(event) => setReviewNotes((current) => ({ ...current, [company.id]: event.target.value }))} />
          {company.reviewNote && <p className="mt-3 text-xs text-slate-500">Previous note: {company.reviewNote}</p>}
        </article>
      ))}
    </div>
  );
};

const JobsTable: React.FC<{
  jobs: JobRecord[];
  onReview: (job: JobRecord, status: 'approved' | 'rejected', reviewNote?: string) => void;
}> = ({ jobs, onReview }) => {
  const [reviewNotes, setReviewNotes] = useState<Record<number, string>>({});
  return (
    <div className="space-y-3">
      {jobs.length === 0 ? <EmptyPanel title="No jobs match this view" /> : jobs.map((job) => (
        <article key={job.id} className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="font-bold text-slate-900">{job.title}</h2><StatusBadge status={job.status} /></div><p className="mt-1 text-sm text-slate-600">{job.companyName} · {job.location} · {job.employmentType} · {job.workMode}</p><p className="mt-1 text-xs text-slate-500">{job.applicationCount ?? 0} applications · Submitted {formatShortDate(job.createdAt)}</p></div>
            {['pending', 'rejected'].includes(job.status) && <div className="flex gap-2"><Button size="sm" disabled={job.companyStatus !== 'approved'} onClick={() => onReview(job, 'approved', reviewNotes[job.id])}>Approve</Button><Button size="sm" variant="outline" onClick={() => onReview(job, 'rejected', reviewNotes[job.id])}>Reject</Button></div>}
          </div>
          <p className="mt-4 line-clamp-4 whitespace-pre-line text-sm leading-6 text-slate-600">{job.description}</p>
          {['pending', 'rejected'].includes(job.status) && <input className="mt-4 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" maxLength={1000} aria-label={`Review note for ${job.title}`} placeholder="Optional note for this review" value={reviewNotes[job.id] ?? ''} onChange={(event) => setReviewNotes((current) => ({ ...current, [job.id]: event.target.value }))} />}
          {job.reviewNote && <p className="mt-3 text-xs text-slate-500">Review note: {job.reviewNote}</p>}
        </article>
      ))}
    </div>
  );
};

const ApplicationsTable: React.FC<{ applications: Awaited<ReturnType<typeof adminService.applications>> }> = ({ applications }) => (
  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
    {applications.length === 0 ? <EmptyPanel title="No applications found" /> : applications.map((application) => (
      <div key={application.id} className="grid gap-3 border-b border-slate-100 p-5 last:border-0 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_120px_140px] md:items-center">
        <div><p className="text-sm font-bold text-slate-900">{application.seekerName || 'Seeker'}</p><p className="mt-1 text-xs text-slate-500">{application.seekerEmail}</p><p className="mt-1 text-xs text-slate-500">{application.seekerQualification || 'No education details'}{application.seekerInstitution ? ` · ${application.seekerInstitution}` : ''}</p></div>
        <div><p className="text-sm font-semibold text-slate-800">{application.jobTitle}</p><p className="mt-1 text-xs text-slate-500">{application.companyName}</p></div>
        <StatusBadge status={application.status} />
        <span className="text-xs text-slate-500">{formatShortDate(application.appliedAt)}</span>
      </div>
    ))}
  </div>
);

const ActivityTable: React.FC<{ activity: AuditRecord[] }> = ({ activity }) => (
  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
    {activity.length === 0 ? <EmptyPanel title="No audit events have been recorded" /> : activity.map((item) => (
      <div key={item.id} className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 p-5 last:border-0">
        <div><p className="font-semibold capitalize text-slate-900">{item.action.replace('.', ' ')}</p><p className="mt-1 text-xs text-slate-500">By {item.actorName || item.actorEmail} · {item.actorEmail}</p><p className="mt-1 text-xs text-slate-500">{item.entityType}{item.entityId ? ` #${item.entityId}` : ''}</p>{item.details && <pre className="mt-2 max-w-2xl whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-2 text-[11px] text-slate-500">{item.details}</pre>}</div>
        <time className="text-xs text-slate-400">{formatShortDate(item.createdAt)}</time>
      </div>
    ))}
  </div>
);

export default AdminConsolePage;
