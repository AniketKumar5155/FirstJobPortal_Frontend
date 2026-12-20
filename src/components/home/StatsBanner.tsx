import React from 'react';
import { Users, Building2, Briefcase, Award } from 'lucide-react';

export interface StatsBannerProps {
  metrics: {
    jobs: number;
    companies: number;
    seekers: number;
    applications: number;
  };
}

export const StatsBanner: React.FC<StatsBannerProps> = ({ metrics }) => {
  const stats = [
    {
      icon: <Briefcase className="w-6 h-6 text-brand-600" />,
      value: metrics.jobs.toLocaleString('en-IN'),
      label: 'Published job openings',
    },
    {
      icon: <Building2 className="w-6 h-6 text-brand-600" />,
      value: metrics.companies.toLocaleString('en-IN'),
      label: 'Companies hiring',
    },
    {
      icon: <Users className="w-6 h-6 text-brand-600" />,
      value: metrics.seekers.toLocaleString('en-IN'),
      label: 'Verified job seekers',
    },
    {
      icon: <Award className="w-6 h-6 text-brand-600" />,
      value: metrics.applications.toLocaleString('en-IN'),
      label: 'Applications submitted',
    },
  ];

  return (
    <section className="bg-white border-y border-slate-200/80 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {stats.map((stat, idx) => (
            <div key={idx} className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50/50 border border-slate-100">
              <div className="p-3 rounded-xl bg-brand-50 text-brand-600 shrink-0">
                {stat.icon}
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  {stat.value}
                </p>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">
                  {stat.label}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsBanner;
