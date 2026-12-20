import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, BriefcaseBusiness, Building2, FileCheck2, Users } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { EmptyPanel, ErrorPanel, LoadingPanel, MetricCard, PageHeader, formatShortDate } from '../../components/dashboard/DashboardUi';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { adminService } from '../../services/platform.service';
import type { AdminDashboard } from '../../types/types.platform';
import { ROUTES } from '../../routes/routes.config';
import { getErrorMessage } from '../../utils/utils.validation';
import { useStore } from '../../store/useStore';

export const AdminDashboardPage: React.FC<{ role: 'admin' | 'superadmin' }> = ({ role }) => {
  const [data, setData] = useState<AdminDashboard | null>(null);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  const { profileName } = useStore();

  useEffect(() => {
    let active = true;
    adminService.dashboard().then((result) => { if (active) setData(result); })
      .catch((requestError: unknown) => { if (active) setError(getErrorMessage(requestError)); });
    return () => { active = false; };
  }, [reload]);

  return (
    <PortalLayout role={role}>
      {error && !data ? <ErrorPanel message={error} onRetry={() => { setError(''); setReload((count) => count + 1); }} /> : null}
      {!data && !error ? <LoadingPanel label="Loading platform metrics…" /> : null}
      {data && (
        <>
          <PageHeader
            eyebrow={role === 'superadmin' ? 'Platform control' : 'Platform operations'}
            title={`Welcome${profileName ? `, ${profileName.split(' ')[0]}` : ''}`}
            description="A live overview of accounts, employer companies, job listings, application activity, and items needing attention."
            action={<Link to={ROUTES.ADMIN_CONSOLE}><Button leftIcon={<Activity className="h-4 w-4" />}>Open operations console</Button></Link>}
          />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="Job seekers" value={data.metrics.seekers} helper={`${data.metrics.newAccountsLast7Days} new accounts in 7 days`} icon={<Users className="h-5 w-5" />} />
            <MetricCard label="Employers" value={data.metrics.employers} helper={`${data.metrics.pendingCompanies} companies awaiting review`} icon={<Building2 className="h-5 w-5" />} accent="bg-violet-50 text-violet-700" />
            <MetricCard label="Published jobs" value={data.metrics.activeJobs} helper={`${data.metrics.pendingJobs} listings awaiting review`} icon={<BriefcaseBusiness className="h-5 w-5" />} accent="bg-emerald-50 text-emerald-700" />
            <MetricCard label="Applications" value={data.metrics.applications} helper="All-time candidate applications" icon={<FileCheck2 className="h-5 w-5" />} accent="bg-amber-50 text-amber-700" />
          </div>
          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <Link to={`${ROUTES.ADMIN_CONSOLE}?tab=companies`} className="rounded-2xl border border-amber-200 bg-amber-50 p-5 transition hover:shadow-sm">
              <p className="text-sm font-bold text-amber-950">Company reviews</p>
              <p className="mt-1 text-3xl font-black text-amber-900">{data.metrics.pendingCompanies}</p>
              <p className="mt-1 text-xs text-amber-800">Employer accounts waiting for approval</p>
            </Link>
            <Link to={`${ROUTES.ADMIN_CONSOLE}?tab=jobs`} className="rounded-2xl border border-brand-100 bg-brand-50 p-5 transition hover:shadow-sm">
              <p className="text-sm font-bold text-brand-950">Job reviews</p>
              <p className="mt-1 text-3xl font-black text-brand-900">{data.metrics.pendingJobs}</p>
              <p className="mt-1 text-xs text-brand-800">Listings waiting for moderation</p>
            </Link>
          </div>
          <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5">
            <div className="mb-5 flex items-center justify-between"><div><h2 className="font-bold text-slate-900">Recent admin activity</h2><p className="mt-1 text-xs text-slate-500">A traceable record of platform operations</p></div><Link className="text-xs font-bold text-brand-700 hover:underline" to={`${ROUTES.ADMIN_CONSOLE}?tab=activity`}>View activity</Link></div>
            {data.recentActivity.length === 0 ? <EmptyPanel title="No moderation activity yet" description="Review actions will appear here with who performed them and when." /> : (
              <div className="divide-y divide-slate-100">
                {data.recentActivity.map((item) => (
                  <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div><p className="text-sm font-semibold text-slate-900">{item.action.replace('.', ' ')}</p><p className="mt-1 text-xs text-slate-500">{item.actorName || item.actorEmail} · {item.entityType}{item.entityId ? ` #${item.entityId}` : ''}</p></div>
                    <time className="text-xs text-slate-400">{formatShortDate(item.createdAt)}</time>
                  </div>
                ))}
              </div>
            )}
          </section>
          {role === 'superadmin' && (
            <section className="mt-6 rounded-2xl border border-violet-200 bg-violet-50 p-5">
              <h2 className="font-bold text-violet-950">Administrator access</h2>
              <p className="mt-1 text-sm text-violet-800">{data.metrics.admins} active admin accounts. Superadmins can provision or deactivate administrators in the user management console.</p>
            </section>
          )}
        </>
      )}
    </PortalLayout>
  );
};

export default AdminDashboardPage;
