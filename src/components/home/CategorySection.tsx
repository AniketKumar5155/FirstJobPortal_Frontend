import React from 'react';
import { Link } from 'react-router-dom';
import {
  Code,
  Palette,
  BarChart3,
  Layers,
  Coins,
  Megaphone,
  Headphones,
  Users2,
  ArrowRight,
} from 'lucide-react';
import { ROUTES } from '../../routes/routes.config';

export const CategorySection: React.FC = () => {
  const categories = [
    {
      icon: <Code className="w-6 h-6 text-indigo-600" />,
      bg: 'bg-indigo-50',
      title: 'Engineering & Technology',
      jobs: '124,000+ jobs',
    },
    {
      icon: <Palette className="w-6 h-6 text-pink-600" />,
      bg: 'bg-pink-50',
      title: 'Design & Creative',
      jobs: '32,500+ jobs',
    },
    {
      icon: <BarChart3 className="w-6 h-6 text-emerald-600" />,
      bg: 'bg-emerald-50',
      title: 'Data & Analytics',
      jobs: '45,200+ jobs',
    },
    {
      icon: <Layers className="w-6 h-6 text-blue-600" />,
      bg: 'bg-blue-50',
      title: 'Product Management',
      jobs: '28,000+ jobs',
    },
    {
      icon: <Coins className="w-6 h-6 text-amber-600" />,
      bg: 'bg-amber-50',
      title: 'Finance & Accounting',
      jobs: '51,000+ jobs',
    },
    {
      icon: <Megaphone className="w-6 h-6 text-purple-600" />,
      bg: 'bg-purple-50',
      title: 'Sales & Marketing',
      jobs: '68,400+ jobs',
    },
    {
      icon: <Headphones className="w-6 h-6 text-cyan-600" />,
      bg: 'bg-cyan-50',
      title: 'Customer Operations',
      jobs: '39,100+ jobs',
    },
    {
      icon: <Users2 className="w-6 h-6 text-rose-600" />,
      bg: 'bg-rose-50',
      title: 'Human Resources',
      jobs: '22,700+ jobs',
    },
  ];

  return (
    <section id="categories" className="py-20 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
              Explore Sectors
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
              Popular Job Categories
            </h2>
          </div>
          <Link
            to={ROUTES.SIGNUP}
            className="mt-4 md:mt-0 inline-flex items-center gap-1.5 text-sm font-bold text-brand-600 hover:text-brand-700 transition-colors group"
          >
            <span>View all 45+ categories</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat, idx) => (
            <Link
              key={idx}
              to={ROUTES.SIGNUP}
              className="group p-6 rounded-2xl bg-white border border-slate-200/80 hover:border-brand-400 hover:shadow-lg hover:shadow-brand-500/5 transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className={`w-12 h-12 rounded-xl ${cat.bg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  {cat.icon}
                </div>
                <h3 className="text-base font-bold text-slate-900 group-hover:text-brand-600 transition-colors">
                  {cat.title}
                </h3>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-4">
                {cat.jobs}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategorySection;
