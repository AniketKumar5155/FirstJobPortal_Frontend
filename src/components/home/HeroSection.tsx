import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Sparkles, ArrowRight } from 'lucide-react';
import { ROUTES } from '../../routes/routes.config';
import { Button } from '../common/Button';

export const HeroSection: React.FC = () => {
  const navigate = useNavigate();
  const [jobTitle, setJobTitle] = useState('');
  const [location, setLocation] = useState('');
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (jobTitle.trim()) params.set('search', jobTitle.trim());
    if (location.trim()) params.set('location', location.trim());
    const query = params.toString();
    navigate(`${ROUTES.PUBLIC_JOBS}${query ? `?${query}` : ''}`);
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-brand-50/60 via-white to-slate-50 pt-16 pb-20 lg:pt-24 lg:pb-28">
      {/* Subtle decorative background blur shapes */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 pointer-events-none overflow-hidden opacity-40">
        <div className="absolute top-[-20%] left-[10%] w-96 h-96 bg-brand-200/50 rounded-full blur-3xl" />
        <div className="absolute top-[-10%] right-[10%] w-96 h-96 bg-blue-300/40 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Top Announcement Pill */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-100/80 border border-brand-200 text-brand-800 text-xs sm:text-sm font-semibold mb-6 shadow-sm">
          <Sparkles className="w-4 h-4 text-brand-600" />
          <span>Your next opportunity starts here</span>
        </div>

        {/* Main Headline */}
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight max-w-4xl mx-auto leading-[1.15]">
          Find your dream job &amp; build your{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-brand-400">
            next big career
          </span>
        </h1>

        <p className="mt-5 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Explore verified openings from employers, then build your profile and apply when you are ready.
        </p>

        {/* Search Bar Container */}
        <form
          onSubmit={handleSearch}
          className="mt-10 max-w-4xl mx-auto bg-white p-2.5 sm:p-3 rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-2xl shadow-slate-200/60 flex flex-col md:flex-row items-center gap-2"
        >
          {/* Job title / skill */}
          <div className="relative flex-1 w-full flex items-center px-3 py-2 border-b md:border-b-0 md:border-r border-slate-100">
            <Search className="w-5 h-5 text-slate-400 shrink-0 mr-3" />
            <input
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="Job title, keywords, or company"
              className="w-full text-sm text-slate-900 placeholder:text-slate-400 bg-transparent focus:outline-none"
            />
          </div>

          {/* Location */}
          <div className="relative flex-1 w-full flex items-center px-3 py-2 border-b md:border-b-0 md:border-r border-slate-100">
            <MapPin className="w-5 h-5 text-slate-400 shrink-0 mr-3" />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City, state, or 'Remote'"
              className="w-full text-sm text-slate-900 placeholder:text-slate-400 bg-transparent focus:outline-none"
            />
          </div>

          {/* CTA Search Button */}
          <Button
            type="submit"
            size="lg"
            variant="primary"
            className="w-full md:w-auto font-bold px-8 rounded-xl sm:rounded-2xl"
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Search Jobs
          </Button>
        </form>

      </div>
    </section>
  );
};

export default HeroSection;
