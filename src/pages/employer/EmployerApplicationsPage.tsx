import React, { useEffect, useState } from 'react';
import { Download, Mail } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { EmptyPanel, ErrorPanel, LoadingPanel, PageHeader, StatusBadge, formatShortDate } from '../../components/dashboard/DashboardUi';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { employerService } from '../../services/platform.service';
import { APPLICATION_STATUSES, EMPLOYER_APPLICATION_STATUSES } from '../../types/constant.types';
import type { ApplicationRecord } from '../../types/types.platform';
import { getErrorMessage } from '../../utils/utils.validation';

const NEXT_STATUSES: Partial<Record<ApplicationRecord['status'], readonly string[]>> = {
  applied: EMPLOYER_APPLICATION_STATUSES,
  shortlisted: ['interview', 'rejected', 'hired'],
  interview: ['rejected', 'hired'],
};

export const EmployerApplicationsPage: React.FC = () => {
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [statusChanges, setStatusChanges] = useState<Record<number, string>>({});
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [busyId, setBusyId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    employerService.applications(statusFilter ? statusFilter as ApplicationRecord['status'] : undefined)
      .then((result) => { if (active) setApplications(result); })
      .catch((requestError: unknown) => { if (active) setError(getErrorMessage(requestError)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [statusFilter, reload]);

  const updateStatus = async (application: ApplicationRecord) => {
    const status = statusChanges[application.id];
    if (!status || !EMPLOYER_APPLICATION_STATUSES.includes(status as typeof EMPLOYER_APPLICATION_STATUSES[number])) return;
    setBusyId(application.id);
    setError('');
    try {
      await employerService.updateApplication(
        application.id,
        status as typeof EMPLOYER_APPLICATION_STATUSES[number],
        notes[application.id],
      );
      setReload((count) => count + 1);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusyId(null);
    }
  };

  const downloadResume = async (id: number) => {
    setBusyId(id);
    setError('');
    try {
      await employerService.downloadApplicantResume(id);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <PortalLayout role="employer">
      <PageHeader eyebrow="Hiring pipeline" title="Applicants" description="Review candidate applications, download resumes, and move each applicant through your hiring process." />
      {error && <div className="mb-5"><ErrorPanel message={error} onRetry={() => setReload((count) => count + 1)} /></div>}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">{applications.length} candidates in this view</p>
        <select aria-label="Filter applicants by status" className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
          <option value="">All stages</option>
          {APPLICATION_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
        </select>
      </div>
      {loading ? <LoadingPanel label="Loading applicants…" /> : applications.length === 0 ? (
        <EmptyPanel title="No applicants in this view" description="Applications submitted to your published jobs will appear here." />
      ) : (
        <div className="space-y-4">
          {applications.map((application) => {
            const allowed = NEXT_STATUSES[application.status] ?? [];
            return (
              <article key={application.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold text-slate-950">{application.seekerName || 'Candidate'}</h2>
                      <StatusBadge status={application.status} />
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600"><Mail className="h-3.5 w-3.5" />{application.seekerEmail}</p>
                    <p className="mt-2 text-sm font-medium text-slate-800">Applied for {application.jobTitle}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {application.seekerQualification || 'Education not added'}
                      {application.seekerInstitution ? ` · ${application.seekerInstitution}` : ''}
                      {` · Applied ${formatShortDate(application.appliedAt)}`}
                    </p>
                    {application.coverLetter && <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700"><p className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-500">Cover letter</p>{application.coverLetter}</div>}
                    {application.employerNote && <p className="mt-3 text-xs text-slate-500">Your last note: {application.employerNote}</p>}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                    {application.hasResume && <Button size="sm" variant="outline" isLoading={busyId === application.id} onClick={() => void downloadResume(application.id)} leftIcon={<Download className="h-4 w-4" />}>Resume</Button>}
                    {!application.hasResume && <span className="text-xs text-slate-400">No resume on file</span>}
                  </div>
                </div>
                {allowed.length > 0 && (
                  <div className="mt-5 grid gap-2 border-t border-slate-100 pt-4 sm:grid-cols-[1fr_1.5fr_auto]">
                    <select className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm capitalize" aria-label={`Next stage for ${application.seekerName || 'candidate'}`} value={statusChanges[application.id] ?? ''} onChange={(event) => setStatusChanges((current) => ({ ...current, [application.id]: event.target.value }))}>
                      <option value="">Move to stage…</option>
                      {allowed.map((status) => <option key={status} value={status}>{status}</option>)}
                    </select>
                    <input className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm" placeholder="Optional note for this candidate" maxLength={2000} value={notes[application.id] ?? ''} onChange={(event) => setNotes((current) => ({ ...current, [application.id]: event.target.value }))} />
                    <Button size="sm" disabled={!statusChanges[application.id]} isLoading={busyId === application.id} onClick={() => void updateStatus(application)}>Update stage</Button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </PortalLayout>
  );
};

export default EmployerApplicationsPage;
