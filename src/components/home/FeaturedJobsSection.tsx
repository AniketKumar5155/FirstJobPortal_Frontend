import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BriefcaseBusiness, MapPin } from 'lucide-react';
import { ROUTES } from '../../routes/routes.config';
import type { JobRecord } from '../../types/types.platform';
import { formatCurrency } from '../../utils/utils.formatters';
import { Button } from '../common/Button';

export const FeaturedJobsSection: React.FC<{ jobs: JobRecord[] }> = ({ jobs }) => (
  <section className="bg-white py-20">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-brand-600">Approved by First Job Portal</span>
          <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">Recently published roles</h2>
          <p className="mt-2 text-sm text-slate-500">Openings currently accepting applications from job seekers.</p>
        </div>
        <Link to={ROUTES.LOGIN}><Button variant="outline" size="sm" rightIcon={<ArrowRight className="h-4 w-4" />}>Sign in to browse jobs</Button></Link>
      </div>
      {jobs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-10 text-center">
          <p className="font-semibold text-slate-800">No jobs are published yet</p>
          <p className="mt-1 text-sm text-slate-500">Approved employer listings will appear here.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {jobs.map((job) => (
            <article key={job.id} className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-brand-200 hover:shadow-md">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700"><BriefcaseBusiness className="h-5 w-5" /></div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-slate-900">{job.title}</h3>
                  <p className="mt-1 text-sm font-medium text-slate-600">{job.companyName}</p>
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold capitalize text-slate-600">{job.employmentType}</span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{job.location}</span>
                <span className="rounded-full bg-slate-50 px-2 py-1 capitalize">{job.workMode}</span>
                <span className="rounded-full bg-slate-50 px-2 py-1">{job.experienceMin}–{job.experienceMax ?? 'Any'} years</span>
                {(job.salaryMin || job.salaryMax) && <span className="rounded-full bg-slate-50 px-2 py-1">{job.salaryMin ? formatCurrency(job.salaryMin) : 'Salary open'} – {job.salaryMax ? formatCurrency(job.salaryMax) : 'Open'}</span>}
              </div>
              <p className="mt-4 line-clamp-2 whitespace-pre-line text-sm leading-6 text-slate-600">{job.description}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  </section>
);

export default FeaturedJobsSection;
