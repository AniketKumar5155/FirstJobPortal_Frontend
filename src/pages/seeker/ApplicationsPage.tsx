import React, { useCallback, useEffect, useState } from 'react';
import { BriefcaseBusiness, RotateCcw } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { EmptyPanel, ErrorPanel, LoadingPanel, PageHeader, StatusBadge, formatShortDate } from '../../components/dashboard/DashboardUi';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { seekerService } from '../../services/platform.service';
import type { ApplicationRecord } from '../../types/types.platform';
import { getErrorMessage } from '../../utils/utils.validation';

export const ApplicationsPage: React.FC = () => {
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  const [actionId, setActionId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try { setApplications(await seekerService.applications()); }
    catch (requestError) { setError(getErrorMessage(requestError)); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load, reload]);

  const withdraw = async (id: number) => {
    setActionId(id);
    setError('');
    try {
      await seekerService.withdraw(id);
      setReload((count) => count + 1);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setActionId(null);
    }
  };

  return (
    <PortalLayout role="seeker">
      <PageHeader eyebrow="Your job search" title="My applications" description="Follow your applications and see when employers move them through their hiring process." />
      {error && <div className="mb-5"><ErrorPanel message={error} onRetry={() => setReload((count) => count + 1)} /></div>}
      {loading ? <LoadingPanel label="Loading your applications…" /> : applications.length === 0 ? (
        <EmptyPanel title="You haven’t applied to any jobs yet" description="Your applications and employer updates will appear here." />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="hidden grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_140px_160px] gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 md:grid">
            <span>Position</span><span>Company</span><span>Status</span><span>Applied</span>
          </div>
          {applications.map((application) => (
            <div key={application.id} className="grid gap-3 border-b border-slate-100 p-5 last:border-0 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_140px_160px] md:items-center md:gap-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700"><BriefcaseBusiness className="h-4 w-4" /></div>
                <div><p className="font-bold text-slate-900">{application.jobTitle}</p><p className="mt-1 text-xs text-slate-500 md:hidden">{application.companyName}</p></div>
              </div>
              <p className="hidden truncate text-sm text-slate-600 md:block">{application.companyName}</p>
              <div className="flex items-center justify-between md:contents">
                <StatusBadge status={application.status} />
                <span className="text-xs text-slate-500">{formatShortDate(application.appliedAt)}</span>
              </div>
              {['applied', 'shortlisted'].includes(application.status) && (
                <div className="md:col-start-1 md:col-span-4">
                  <Button size="sm" variant="ghost" isLoading={actionId === application.id} onClick={() => void withdraw(application.id)} leftIcon={<RotateCcw className="h-3.5 w-3.5" />}>Withdraw application</Button>
                </div>
              )}
              {application.employerNote && (
                <div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600 md:col-start-1 md:col-span-4"><strong className="text-slate-800">Employer note:</strong> {application.employerNote}</div>
              )}
            </div>
          ))}
        </div>
      )}
    </PortalLayout>
  );
};

export default ApplicationsPage;
