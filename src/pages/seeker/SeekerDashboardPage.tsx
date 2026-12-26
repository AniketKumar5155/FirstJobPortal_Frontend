import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BriefcaseBusiness, CheckCircle2, FileCheck2, Search, ShieldCheck, Users } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { EmptyPanel, ErrorPanel, LoadingPanel, MetricCard, PageHeader, StatusBadge, formatShortDate } from '../../components/dashboard/DashboardUi';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { seekerService } from '../../services/platform.service';
import type { SeekerDashboard } from '../../types/types.platform';
import { useStore } from '../../store/useStore';
import { ROUTES } from '../../routes/routes.config';
import { getErrorMessage } from '../../utils/utils.validation';

export const SeekerDashboardPage: React.FC = () => {
  const [data, setData] = useState<SeekerDashboard | null>(null);
  const [error, setError] = useState('');
  const [discoveryError, setDiscoveryError] = useState('');
  const [discoveryBusy, setDiscoveryBusy] = useState(false);
  const [reload, setReload] = useState(0);
  const { profileName } = useStore();
  const updateResumeDiscoverability = async (discoverable: boolean) => {
    setDiscoveryError('');
    setDiscoveryBusy(true);
    try {
      await seekerService.setResumeDiscoverability(discoverable);
      setData((current) => current ? { ...current, resumeDiscoverable: discoverable } : current);
    } catch (requestError) {
      setDiscoveryError(getErrorMessage(requestError));
    } finally {
      setDiscoveryBusy(false);
    }
  };

  useEffect(() => {
    let active = true;
    seekerService.dashboard()
      .then((result) => { if (active) setData(result); })
      .catch((requestError: unknown) => { if (active) setError(getErrorMessage(requestError)); });
    return () => { active = false; };
  }, [reload]);

  return (
    <PortalLayout role="seeker">
      {error && !data ? <ErrorPanel message={error} onRetry={() => { setError(''); setReload((count) => count + 1); }} /> : null}
      {!data && !error ? <LoadingPanel label="Loading your career dashboard…" /> : null}
      {data && (
        <>
          <PageHeader
            eyebrow="Your career, in one place"
            title={`Good to see you${profileName ? `, ${profileName.split(' ')[0]}` : ''}`}
            description="Track your applications, keep your profile ready, and discover opportunities that match your next step."
            action={<Link to={ROUTES.JOBS}><Button rightIcon={<Search className="h-4 w-4" />}>Find jobs</Button></Link>}
          />
          <section className="mb-6 rounded-2xl border border-brand-100 bg-gradient-to-r from-brand-50 via-white to-white p-5">
            <div className="sm:flex sm:items-center sm:justify-between sm:gap-6">
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-brand-100 p-2.5 text-brand-700"><ShieldCheck className="h-5 w-5" /></div>
                <div>
                  <h2 className="font-bold text-slate-900">Resume discovery</h2>
                  <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">
                    Opt in to let approved employers find your profile and download your resume. You can turn this off at any time.
                    Turning it off stops future discovery but cannot recall copies already downloaded. Employers you have applied to can still access that application’s resume.
                  </p>
                  {!data.resumeUploaded && (
                    <Link to={ROUTES.ONBOARDING} className="mt-2 inline-block text-sm font-semibold text-brand-700 hover:underline">
                      Upload a resume to enable discovery
                    </Link>
                  )}
                </div>
              </div>
              <label className="mt-4 flex shrink-0 cursor-pointer items-center gap-3 sm:mt-0">
                <span className="text-sm font-semibold text-slate-700">{data.resumeDiscoverable ? 'Opted in' : 'Private'}</span>
                <input
                  type="checkbox"
                  role="switch"
                  aria-label="Allow approved employers to find and download my resume"
                  checked={data.resumeDiscoverable}
                  disabled={!data.resumeUploaded || discoveryBusy}
                  onChange={(event) => void updateResumeDiscoverability(event.target.checked)}
                  className="h-5 w-5 accent-blue-700 disabled:cursor-not-allowed"
                />
              </label>
            </div>
            {discoveryError && <p role="alert" className="mt-3 text-sm text-rose-700">{discoveryError}</p>}
          </section>
          {error && <div role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{error}</div>}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="Applications sent" value={data.metrics.applications} helper="Across all roles" icon={<FileCheck2 className="h-5 w-5" />} />
            <MetricCard label="In review" value={data.metrics.inReview} helper="Applications with employers" icon={<Users className="h-5 w-5" />} accent="bg-violet-50 text-violet-700" />
            <MetricCard label="Interviews" value={data.metrics.interviews} helper="Interview stage" icon={<BriefcaseBusiness className="h-5 w-5" />} accent="bg-amber-50 text-amber-700" />
            <MetricCard label="Offers" value={data.metrics.offers} helper="Positive outcomes" icon={<CheckCircle2 className="h-5 w-5" />} accent="bg-emerald-50 text-emerald-700" />
          </div>

          {!data.profileComplete && (
            <section className="mt-6 rounded-2xl border border-brand-100 bg-gradient-to-r from-brand-50 to-white p-5 sm:flex sm:items-center sm:justify-between sm:gap-6">
              <div>
                <p className="text-sm font-bold text-slate-900">Complete your profile to apply</p>
                <p className="mt-1 text-sm text-slate-600">Your profile is {data.profileCompletion}% complete. Finish the remaining steps and add your resume.</p>
                <div className="mt-3 h-2 max-w-md overflow-hidden rounded-full bg-brand-100">
                  <div className="h-full rounded-full bg-brand-600 transition-all" style={{ width: `${data.profileCompletion}%` }} />
                </div>
              </div>
              <Link to={ROUTES.ONBOARDING} className="mt-4 inline-flex sm:mt-0">
                <Button variant="outline" rightIcon={<ArrowRight className="h-4 w-4" />}>Continue profile</Button>
              </Link>
            </section>
          )}

          <div className="mt-8 grid gap-6 xl:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div><h2 className="font-bold text-slate-900">Recent applications</h2><p className="mt-1 text-xs text-slate-500">The latest updates from employers</p></div>
                <Link to={ROUTES.SEEKER_APPLICATIONS} className="text-xs font-bold text-brand-700 hover:underline">View all</Link>
              </div>
              {data.recentApplications.length === 0 ? <EmptyPanel title="No applications yet" description="Explore current openings and apply when you find a good fit." /> : (
                <div className="divide-y divide-slate-100">
                  {data.recentApplications.map((application) => (
                    <div key={application.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">{application.jobTitle}</p>
                        <p className="mt-1 truncate text-xs text-slate-500">{application.companyName} · {formatShortDate(application.appliedAt)}</p>
                      </div>
                      <StatusBadge status={application.status} />
                    </div>
                  ))}
                </div>
              )}
            </section>
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div><h2 className="font-bold text-slate-900">Recently posted jobs</h2><p className="mt-1 text-xs text-slate-500">New opportunities on First Job Portal</p></div>
                <Link to={ROUTES.JOBS} className="text-xs font-bold text-brand-700 hover:underline">Browse jobs</Link>
              </div>
              {data.recommendedJobs.length === 0 ? <EmptyPanel title="No openings available right now" description="Check back soon for new opportunities." /> : (
                <div className="divide-y divide-slate-100">
                  {data.recommendedJobs.map((job) => (
                    <div key={job.id} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">{job.title}</p>
                        <p className="mt-1 text-xs text-slate-500">{job.companyName} · {job.location}</p>
                      </div>
                      <span className="shrink-0 rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-semibold capitalize text-slate-600">{job.employmentType}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </PortalLayout>
  );
};

export default SeekerDashboardPage;
