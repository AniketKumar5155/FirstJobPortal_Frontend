import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { MainLayout } from '../../components/layout/MainLayout';
import { HeroSection } from '../../components/home/HeroSection';
import { StatsBanner } from '../../components/home/StatsBanner';
import { FeaturedJobsSection } from '../../components/home/FeaturedJobsSection';
import { EmployerSpotlight } from '../../components/home/EmployerSpotlight';
import { OnboardingBanner } from '../../components/home/OnboardingBanner';
import { jobsService } from '../../services/platform.service';
import type { MarketplaceOverview } from '../../types/types.platform';

export const HomePage: React.FC = () => {
  const location = useLocation();
  const [overview, setOverview] = useState<MarketplaceOverview | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    jobsService.marketplace()
      .then((data) => {
        if (active) setOverview(data);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Marketplace data could not be loaded.');
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (location.hash !== '#companies' || (!overview && !error)) return;
    window.requestAnimationFrame(() => {
      document.getElementById('companies')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, [location.hash, overview, error]);

  return (
    <MainLayout>
      <HeroSection />
      {overview ? (
        <>
          <StatsBanner metrics={overview.metrics} />
          <FeaturedJobsSection jobs={overview.jobs} />
          <EmployerSpotlight companies={overview.companies} />
        </>
      ) : error ? (
        <>
          <div role="alert" className="mx-auto my-6 max-w-7xl rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" aria-live="polite">
            {error}
          </div>
          <EmployerSpotlight companies={[]} />
        </>
      ) : (
        <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-slate-500" aria-live="polite">
          Loading current job and company information…
        </div>
      )}
      <OnboardingBanner />
    </MainLayout>
  );
};

export default HomePage;
