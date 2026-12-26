import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BriefcaseBusiness, MapPin, Search } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { InputField } from '../../components/common/InputField';
import { EmptyPanel, ErrorPanel, LoadingPanel, PageHeader } from '../../components/dashboard/DashboardUi';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { MainLayout } from '../../components/layout/MainLayout';
import { ROUTES } from '../../routes/routes.config';
import { jobsService, seekerService } from '../../services/platform.service';
import { EMPLOYMENT_TYPES, WORK_MODES } from '../../types/constant.types';
import type { EmploymentType, WorkMode } from '../../types/constant.types';
import type { JobRecord, Paginated } from '../../types/types.platform';
import { formatCurrency } from '../../utils/utils.formatters';
import { getErrorMessage } from '../../utils/utils.validation';
import { useStore } from '../../store/useStore';

const INITIAL_RESULT: Paginated<JobRecord> = {
  items: [],
  pagination: { page: 1, pageSize: 20, total: 0, totalPages: 0 },
};

export const JobsPage: React.FC<{ publicMode?: boolean }> = ({ publicMode = false }) => {
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') ?? '';
  const initialLocation = searchParams.get('location') ?? '';
  const [results, setResults] = useState(INITIAL_RESULT);
  const [search, setSearch] = useState(initialSearch);
  const [location, setLocation] = useState(initialLocation);
  const [employmentType, setEmploymentType] = useState<EmploymentType | ''>('');
  const [workMode, setWorkMode] = useState<WorkMode | ''>('');
  const [query, setQuery] = useState({ search: initialSearch, location: initialLocation, employmentType: '', workMode: '', page: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [reload, setReload] = useState(0);
  const { isComplete } = useStore();

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await jobsService.list({
        ...query,
        employmentType: query.employmentType as EmploymentType || undefined,
        workMode: query.workMode as WorkMode || undefined,
      });
      setResults(data);
    } catch (requestError) {
      setResults(INITIAL_RESULT);
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => { void load(); }, [load, reload]);

  const apply = async (jobId: number) => {
    setNotice('');
    setError('');
    try {
      const response = await seekerService.apply(jobId);
      setNotice(response.message);
      setReload((count) => count + 1);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  };

  const content = (
    <>
      <PageHeader
        eyebrow={publicMode ? 'Explore opportunities' : 'Discover your next move'}
        title="Find a job that fits"
        description="Browse approved openings from employers on First Job Portal."
      />
      <form className="mb-6 grid min-w-0 grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_180px_150px_auto]" onSubmit={(event) => {
        event.preventDefault();
        setQuery({ search, location, employmentType, workMode, page: 1 });
      }}>
        <InputField label="Job title or keyword" placeholder="e.g. Product designer" value={search} onChange={(event) => setSearch(event.target.value)} leftIcon={<Search className="h-4 w-4" />} />
        <InputField label="Location" placeholder="City or remote" value={location} onChange={(event) => setLocation(event.target.value)} leftIcon={<MapPin className="h-4 w-4" />} />
        <label className="space-y-1.5 text-sm font-semibold text-slate-700">Employment
          <select className="block w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-normal" value={employmentType} onChange={(event) => setEmploymentType(event.target.value as EmploymentType | '')}>
            <option value="">All types</option>{EMPLOYMENT_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
          </select>
        </label>
        <label className="space-y-1.5 text-sm font-semibold text-slate-700">Work mode
          <select className="block w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-normal" value={workMode} onChange={(event) => setWorkMode(event.target.value as WorkMode | '')}>
            <option value="">Any mode</option>{WORK_MODES.map((mode) => <option key={mode} value={mode}>{mode}</option>)}
          </select>
        </label>
        <div className="flex items-end"><Button type="submit" fullWidth>Search</Button></div>
      </form>

      {notice && <div role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-800">{notice}</div>}
      {error && <div className="mb-4"><ErrorPanel message={error} onRetry={() => setReload((count) => count + 1)} /></div>}
      {loading ? <LoadingPanel label="Searching open jobs…" /> : error ? null : results.items.length === 0 ? (
        <EmptyPanel title="No jobs match these filters" description="Try a different title, location, or employment type." />
      ) : (
        <>
          <p className="mb-3 text-sm text-slate-500">{results.pagination.total} open {results.pagination.total === 1 ? 'role' : 'roles'}</p>
          <div className="grid min-w-0 gap-4 xl:grid-cols-2">
            {results.items.map((job) => (
              <article key={job.id} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-200 hover:shadow-md">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h2 className="text-lg font-bold text-slate-950">{job.title}</h2>
                    <p className="mt-1 text-sm font-medium text-slate-600">{job.companyName}</p>
                  </div>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700"><BriefcaseBusiness className="h-5 w-5" /></div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2 text-xs">
                  <span className="rounded-full bg-slate-100 px-3 py-1.5 text-slate-700">{job.location}</span>
                  <span className="rounded-full bg-slate-100 px-3 py-1.5 capitalize text-slate-700">{job.workMode}</span>
                  <span className="rounded-full bg-slate-100 px-3 py-1.5 capitalize text-slate-700">{job.employmentType}</span>
                  <span className="rounded-full bg-slate-100 px-3 py-1.5 text-slate-700">{job.experienceMin}–{job.experienceMax ?? 'Any'} years</span>
                  {(job.salaryMin || job.salaryMax) && <span className="rounded-full bg-slate-100 px-3 py-1.5 text-slate-700">{job.salaryMin ? formatCurrency(job.salaryMin) : 'Salary'} – {job.salaryMax ? formatCurrency(job.salaryMax) : 'Open'}</span>}
                </div>
                <p className="mt-4 line-clamp-3 whitespace-pre-line text-sm leading-6 text-slate-600 [overflow-wrap:anywhere]">{job.description}</p>
                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <p className="text-xs text-slate-400">{job.publishedAt ? `Posted ${new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(new Date(job.publishedAt))}` : 'Recently posted'}</p>
                  {publicMode ? (
                    <Link to={ROUTES.LOGIN}><Button size="sm">Sign in to apply</Button></Link>
                  ) : (
                    <Button size="sm" disabled={!isComplete} onClick={() => void apply(job.id)}>
                      {isComplete ? 'Apply now' : 'Complete profile to apply'}
                    </Button>
                  )}
                </div>
              </article>
            ))}
          </div>
          {results.pagination.totalPages > 1 && (
            <div className="mt-6 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-500">Page {results.pagination.page} of {results.pagination.totalPages}</p>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" disabled={query.page <= 1} onClick={() => setQuery((current) => ({ ...current, page: current.page - 1 }))}>Previous</Button>
                <Button size="sm" variant="outline" disabled={query.page >= results.pagination.totalPages} onClick={() => setQuery((current) => ({ ...current, page: current.page + 1 }))}>Next</Button>
              </div>
            </div>
          )}
        </>
      )}
    </>
  );

  return publicMode ? (
    <MainLayout>
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">{content}</div>
    </MainLayout>
  ) : <PortalLayout role="seeker">{content}</PortalLayout>;
};

export default JobsPage;
