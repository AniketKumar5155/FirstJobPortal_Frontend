import React from 'react';
import { Building2, MapPin } from 'lucide-react';

export interface HiringCompany {
  id: number;
  name: string;
  industry: string | null;
  location: string | null;
  openings: number;
}

export const EmployerSpotlight: React.FC<{ companies: HiringCompany[] }> = ({ companies }) => (
  <section id="companies" className="scroll-mt-24 border-t border-slate-200/80 bg-slate-50 py-20">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="mx-auto mb-10 max-w-2xl text-center">
        <span className="text-xs font-bold uppercase tracking-wider text-brand-600">Verified employers</span>
        <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">Companies with open roles</h2>
        <p className="mt-2 text-sm text-slate-500">These employer profiles have approved openings currently visible to job seekers.</p>
      </div>
      {companies.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center">
          <p className="font-semibold text-slate-800">No employers are hiring just yet</p>
          <p className="mt-1 text-sm text-slate-500">Approved employers will be featured when they publish jobs.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {companies.map((company) => (
            <article key={company.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700"><Building2 className="h-5 w-5" /></div>
              <h3 className="mt-4 font-bold text-slate-900">{company.name}</h3>
              <p className="mt-1 text-xs text-slate-500">{company.industry || 'Employer on First Job Portal'}</p>
              {company.location && <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500"><MapPin className="h-3.5 w-3.5" />{company.location}</p>}
              <div className="mt-4 border-t border-slate-100 pt-3">
                <span className="text-xs font-bold text-brand-700">{company.openings} open {company.openings === 1 ? 'role' : 'roles'}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  </section>
);

export default EmployerSpotlight;
