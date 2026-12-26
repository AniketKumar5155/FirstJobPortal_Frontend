import React, { useEffect, useState } from 'react';
import { Download, Search, UserRound, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../routes/routes.config';
import { Button } from '../../components/common/Button';
import { EmptyPanel, ErrorPanel, LoadingPanel, PageHeader } from '../../components/dashboard/DashboardUi';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { employerService } from '../../services/platform.service';
import type { CandidateSearchRecord, Paginated } from '../../types/types.platform';
import { getErrorMessage } from '../../utils/utils.validation';

export const EmployerCandidatesPage: React.FC = () => {
  const [results, setResults] = useState<Paginated<CandidateSearchRecord> | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyCandidateId, setBusyCandidateId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    employerService.candidates(search, page)
      .then((response) => { if (active) setResults(response); })
      .catch((requestError: unknown) => { if (active) setError(getErrorMessage(requestError)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [search, page, reload]);

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
    setReload((count) => count + 1);
  };

  const downloadResume = async (candidate: CandidateSearchRecord) => {
    setBusyCandidateId(candidate.seekerId);
    setError('');
    try {
      await employerService.downloadCandidateResume(candidate.seekerId);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusyCandidateId(null);
    }
  };

  return (
    <PortalLayout role="employer">
      <PageHeader
        eyebrow="Candidate discovery"
        title="Candidate profiles"
        description="Search profiles shared by job seekers and access their resume directly from the profile. Available to approved employers with Premium."
      />
      <Link to={ROUTES.EMPLOYER_PREMIUM} className="mb-5 flex items-center justify-between gap-4 rounded-2xl border border-blue-200 bg-gradient-to-r from-slate-950 via-blue-950 to-rose-950 px-5 py-4 text-white transition hover:shadow-lg">
        <span className="flex items-center gap-3"><Sparkles className="h-5 w-5 shrink-0 text-rose-200"/><span><span className="block text-sm font-bold">Powered by Premium</span><span className="mt-0.5 block text-xs text-blue-100">Discover candidate profiles and open shared resumes from one place.</span></span></span>
        <span className="shrink-0 text-xs font-bold">{results ? 'View plan' : 'Explore Premium'} →</span>
      </Link>
      {error && <div className="mb-5"><ErrorPanel message={error} onRetry={() => setReload((count) => count + 1)} /></div>}
      <form onSubmit={submitSearch} className="mb-5 flex flex-col gap-2 sm:flex-row">
        <label htmlFor="candidate-search" className="sr-only">Search candidates</label>
        <input
          id="candidate-search"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          maxLength={120}
          placeholder="Search by name, education, or experience"
          className="min-h-11 flex-1 rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
        />
        <Button type="submit" leftIcon={<Search className="h-4 w-4" />}>Search</Button>
      </form>
      {results && !loading && (
        <p className="mb-4 text-sm text-slate-500">
          {results.pagination.total} candidate{results.pagination.total === 1 ? '' : 's'} available to discover
        </p>
      )}
      {loading ? <LoadingPanel label="Loading opt-in candidates…" /> : error ? null : results?.items.length ? (
        <div className="space-y-4">
          {results.items.map((candidate) => (
            <article key={candidate.seekerId} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="rounded-xl bg-brand-50 p-2.5 text-brand-700"><UserRound className="h-5 w-5" /></div>
                  <div className="min-w-0">
                    <h2 className="text-lg font-bold text-slate-950">{candidate.fullName}</h2>
                    <p className="mt-1 text-sm text-slate-700">{candidate.highestQualification}</p>
                    <p className="text-sm text-slate-500">{candidate.institutionName}</p>
                    {candidate.academicScore !== null && candidate.scoreType && (
                      <p className="mt-1 text-xs text-slate-500">
                        Academic score: {candidate.academicScore} {candidate.scoreType}
                      </p>
                    )}
                    <p className="mt-2 text-sm text-slate-600">
                      {candidate.hasWorkExperience
                        ? [candidate.experienceTitle, candidate.experienceCompany].filter(Boolean).join(' · ')
                        : 'No work experience listed'}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <Link to={ROUTES.EMPLOYER_CANDIDATES + `/${candidate.seekerId}`} className="inline-flex min-h-10 items-center rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">View profile</Link>
                  <Button size="sm" variant="outline" isLoading={busyCandidateId === candidate.seekerId} onClick={() => void downloadResume(candidate)} leftIcon={<Download className="h-4 w-4" />}>Resume</Button>
                </div>
              </div>
            </article>
          ))}
          {results.pagination.totalPages > 1 && (
            <nav aria-label="Candidate search pages" className="flex items-center justify-between pt-2">
              <p className="text-xs text-slate-500">
                Page {results.pagination.page} of {results.pagination.totalPages}
              </p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>
                  Previous
                </Button>
                <Button variant="outline" size="sm" disabled={page >= results.pagination.totalPages} onClick={() => setPage((current) => current + 1)}>
                  Next
                </Button>
              </div>
            </nav>
          )}
        </div>
      ) : (
        <EmptyPanel
          title={search ? 'No matching opt-in candidates' : 'No candidates have opted in yet'}
          description={search ? 'Try a different name, qualification, institution, or experience term.' : 'Candidates who enable resume discovery will appear here.'}
        />
      )}
    </PortalLayout>
  );
};

export default EmployerCandidatesPage;
