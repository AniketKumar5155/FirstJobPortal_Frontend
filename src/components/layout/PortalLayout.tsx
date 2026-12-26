import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  BriefcaseBusiness,
  Building2,
  FileCheck2,
  LayoutDashboard,
  LogOut,
  Search,
  Settings,
  Shield,
  Users,
  Sparkles,
  Menu,
  X,
} from 'lucide-react';
import { Button } from '../common/Button';
import { useStore } from '../../store/useStore';
import { ROUTES } from '../../routes/routes.config';
import type { UserRole } from '../../types/constant.types';
import { authService } from '../../services/auth.service';
import { getErrorMessage } from '../../utils/utils.validation';

interface PortalLink {
  label: string;
  to: string;
  icon: React.ReactNode;
}

const linksForRole = (role: UserRole): PortalLink[] => {
  if (role === 'seeker') {
    return [
      { label: 'Overview', to: ROUTES.SEEKER_DASHBOARD, icon: <LayoutDashboard /> },
      { label: 'Find jobs', to: ROUTES.JOBS, icon: <Search /> },
      { label: 'My applications', to: ROUTES.SEEKER_APPLICATIONS, icon: <FileCheck2 /> },
      { label: 'My profile', to: ROUTES.ONBOARDING_PROFILE, icon: <Users /> },
    ];
  }
  if (role === 'employer') {
    return [
      { label: 'Overview', to: ROUTES.EMPLOYER_DASHBOARD, icon: <LayoutDashboard /> },
      { label: 'Manage jobs', to: ROUTES.EMPLOYER_JOBS, icon: <BriefcaseBusiness /> },
      { label: 'Applicants', to: ROUTES.EMPLOYER_APPLICATIONS, icon: <Users /> },
      { label: 'Candidate search', to: ROUTES.EMPLOYER_CANDIDATES, icon: <Search /> },
      { label: 'Premium access', to: ROUTES.EMPLOYER_PREMIUM, icon: <Sparkles /> },
    ];
  }
  const adminLinks: PortalLink[] = [
    { label: 'Overview', to: role === 'superadmin' ? ROUTES.SUPERADMIN_DASHBOARD : ROUTES.ADMIN_DASHBOARD, icon: <LayoutDashboard /> },
    { label: 'Operations console', to: ROUTES.ADMIN_CONSOLE, icon: <Settings /> },
    { label: 'Jobs', to: `${ROUTES.ADMIN_CONSOLE}?tab=jobs`, icon: <BriefcaseBusiness /> },
  ];
  if (role === 'superadmin') {
    adminLinks.push({ label: 'Admin access', to: ROUTES.ADMIN_CONSOLE, icon: <Shield /> });
  }
  adminLinks.push({ label: 'Activity log', to: `${ROUTES.ADMIN_CONSOLE}?tab=activity`, icon: <Activity /> });
  return adminLinks;
};

const roleTitles: Record<UserRole, string> = {
  seeker: 'Seeker workspace',
  employer: 'Employer workspace',
  admin: 'Admin workspace',
  superadmin: 'Platform control',
};

export const PortalLayout: React.FC<{
  role: UserRole;
  children: React.ReactNode;
}> = ({ role, children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { email, profileName, resetOnboarding } = useStore();
  const [signOutError, setSignOutError] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const displayName = profileName || email.split('@')[0] || 'Account';
  const links = linksForRole(role);
  const navigationLinks = () => (
    <nav className="flex flex-col gap-1" aria-label={`${roleTitles[role]} navigation`}>
      {links.map((link) => {
        const [linkPath, linkQuery] = link.to.split('?');
        const active = location.pathname === linkPath && location.search === (linkQuery ? `?${linkQuery}` : '');
        return (
          <Link
            key={link.label}
            to={link.to}
            onClick={() => setMobileNavOpen(false)}
            aria-current={active ? 'page' : undefined}
            className={`flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
              active ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            {React.cloneElement(link.icon as React.ReactElement<{ className?: string }>, { className: 'h-4 w-4 shrink-0' })}
            {link.label}
          </Link>
        );
      })}
    </nav>
  );

  const signOut = async () => {
    setSignOutError('');
    try {
      await authService.logout();
      resetOnboarding();
      navigate(ROUTES.HOME, { replace: true });
    } catch (error) {
      setSignOutError(getErrorMessage(error));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-slate-950 via-brand-700 to-accent-600 text-white"><BriefcaseBusiness className="h-4 w-4" /></div>
            <div>
              <p className="text-base font-black leading-tight">First Job Portal</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{roleTitles[role]}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-right xl:block">
              <p className="max-w-48 truncate text-sm font-bold text-slate-800">{displayName}</p>
              <p className="max-w-48 truncate text-xs text-slate-500">{email}</p>
            </div>
            <Button size="sm" variant="ghost" leftIcon={<LogOut className="h-4 w-4" />} onClick={signOut}>
              <span className="hidden sm:inline">Sign out</span>
            </Button>
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 lg:hidden"
              aria-label={mobileNavOpen ? 'Close workspace menu' : 'Open workspace menu'}
              aria-expanded={mobileNavOpen}
              aria-controls="workspace-mobile-navigation"
              onClick={() => setMobileNavOpen((open) => !open)}
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>
      {signOutError && <p role="alert" className="border-b border-rose-200 bg-rose-50 px-4 py-2 text-center text-sm text-rose-700">{signOutError}</p>}
      {mobileNavOpen && (
        <div id="workspace-mobile-navigation" className="border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
          {navigationLinks()}
        </div>
      )}
      <div className="mx-auto grid max-w-[1600px] lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="hidden border-slate-200 bg-white px-4 py-7 lg:block lg:min-h-[calc(100vh-4rem)] lg:border-r">
          <p className="px-3 pb-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Workspace</p>
          {navigationLinks()}
          {role === 'employer' && (
            <div className="mt-8 hidden rounded-2xl border border-brand-100 bg-brand-50/70 p-4 lg:block">
              <Building2 className="h-5 w-5 text-brand-700" />
              <p className="mt-3 text-xs font-bold text-slate-900">Company review</p>
              <p className="mt-1 text-xs leading-5 text-slate-600">Your company needs approval before jobs can be published.</p>
            </div>
          )}
        </aside>
        <main className="min-w-0 px-4 py-6 sm:px-6 sm:py-8 lg:px-9 lg:py-9">{children}</main>
      </div>
    </div>
  );
};

export default PortalLayout;
