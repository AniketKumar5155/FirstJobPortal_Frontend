import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BriefcaseBusiness, Download, GraduationCap, UserRound } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { ErrorPanel, LoadingPanel, PageHeader } from '../../components/dashboard/DashboardUi';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { ROUTES } from '../../routes/routes.config';
import { employerService } from '../../services/platform.service';
import type { CandidateProfileRecord } from '../../types/types.platform';
import { getErrorMessage } from '../../utils/utils.validation';

export const EmployerCandidateProfilePage: React.FC = () => {
  const { candidateId } = useParams();
  const [profile, setProfile] = useState<CandidateProfileRecord | null>(null);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    let active = true;
    const id = Number(candidateId);
    if (!Number.isSafeInteger(id) || id < 1) { setError('Candidate profile not found.'); return; }
    employerService.candidateProfile(id).then((result) => { if (active) setProfile(result); })
      .catch((requestError: unknown) => { if (active) setError(getErrorMessage(requestError)); });
    return () => { active = false; };
  }, [candidateId]);

  const downloadResume = async () => {
    if (!profile) return;
    setDownloading(true);
    setError('');
    try { await employerService.downloadCandidateResume(profile.seekerId); }
    catch (requestError) { setError(getErrorMessage(requestError)); }
    finally { setDownloading(false); }
  };

  return (
    <PortalLayout role="employer">
      <Link to={ROUTES.EMPLOYER_CANDIDATES} className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-brand-700"><ArrowLeft className="h-4 w-4" /> Back to candidates</Link>
      {error && <div className="mb-5"><ErrorPanel message={error} onRetry={() => window.location.reload()} /></div>}
      {!profile && !error && <LoadingPanel label="Loading candidate profile…" />}
      {profile && <>
        <PageHeader eyebrow="Premium candidate profile" title={profile.fullName} description="Profile details and resume shared by this job seeker for employer discovery." action={<Button onClick={() => void downloadResume()} isLoading={downloading} leftIcon={<Download className="h-4 w-4" />}>Download resume</Button>} />
        <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3"><div className="rounded-xl bg-blue-50 p-3 text-blue-700"><GraduationCap className="h-5 w-5" /></div><div><p className="text-xs font-bold uppercase tracking-wider text-slate-500">Education</p><h2 className="mt-1 text-lg font-bold text-slate-950">{profile.highestQualification}</h2></div></div>
            <p className="ml-14 mt-1 text-sm text-slate-600">{profile.institutionName}</p>
            {profile.academicScore !== null && profile.scoreType && <p className="ml-14 mt-2 text-sm text-slate-500">Academic score: {profile.academicScore} {profile.scoreType}</p>}
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3"><div className="rounded-xl bg-rose-50 p-3 text-rose-700"><BriefcaseBusiness className="h-5 w-5" /></div><div><p className="text-xs font-bold uppercase tracking-wider text-slate-500">Experience</p><h2 className="mt-1 text-lg font-bold text-slate-950">{profile.hasWorkExperience ? profile.experienceTitle : 'Early career'}</h2></div></div>
            {profile.hasWorkExperience ? <><p className="ml-14 mt-1 text-sm text-slate-600">{profile.experienceCompany}</p>{profile.responsibilities && <p className="mt-5 whitespace-pre-wrap text-sm leading-6 text-slate-600">{profile.responsibilities}</p>}</> : <p className="ml-14 mt-1 text-sm text-slate-600">No work experience listed</p>}
          </section>
        </div>
        <section className="mt-5 flex flex-col gap-4 rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3"><div className="rounded-xl bg-white p-2.5 text-brand-700 shadow-sm"><UserRound className="h-5 w-5" /></div><div><h2 className="font-bold text-slate-900">Resume shared for discovery</h2><p className="mt-1 text-sm text-slate-600">This seeker has enabled resume discovery. Use the resume with care for hiring purposes only.</p></div></div>
          <Button onClick={() => void downloadResume()} isLoading={downloading} leftIcon={<Download className="h-4 w-4" />}>Download resume</Button>
        </section>
      </>}
    </PortalLayout>
  );
};

export default EmployerCandidateProfilePage;
