import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, User, LogOut, ArrowRight, Menu, X } from 'lucide-react';
import { ROUTES } from '../../routes/routes.config';
import { useStore } from '../../store/useStore';
import { Button } from '../common/Button';
import { ROLE_HOME_ROUTES } from '../../routes/routes.config';
import { authService } from '../../services/auth.service';
import { getErrorMessage } from '../../utils/utils.validation';

export const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, fullName, profileName, email, userRole, resetOnboarding } = useStore();
  const [signOutError, setSignOutError] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSignOut = async () => {
    setSignOutError('');
    try {
      await authService.logout();
      resetOnboarding();
      setMobileMenuOpen(false);
      navigate(ROUTES.HOME);
    } catch (error) {
      setSignOutError(getErrorMessage(error));
    }
  };

  const displayName = profileName || fullName || email.split('@')[0] || 'My Account';
  const dashboardRoute = userRole ? ROLE_HOME_ROUTES[userRole] : ROUTES.LOGIN;
  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <Link to={ROUTES.HOME} onClick={closeMobileMenu} className="flex shrink-0 items-center gap-2.5 sm:gap-3 group">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-slate-950 via-brand-700 to-accent-600 flex items-center justify-center text-white shadow-md shadow-brand-500/20 group-hover:scale-105 transition-transform">
            <Briefcase className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <span className="whitespace-nowrap text-base font-black tracking-tight text-slate-900 transition-colors group-hover:text-brand-600 sm:text-2xl">
              First <span className="text-brand-600">Job</span> <span className="text-accent-600">Portal</span>
            </span>
            <span className="hidden text-[10px] font-bold uppercase tracking-wider text-slate-400 -mt-1 lg:block">
              Careers & Talent
            </span>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden items-center gap-8 text-sm font-semibold text-slate-600 lg:flex">
          <Link to={ROUTES.PUBLIC_JOBS} className="hover:text-brand-600 transition-colors">
            Jobs
          </Link>
          <Link to={`${ROUTES.HOME}#companies`} className="hover:text-brand-600 transition-colors">
            Companies
          </Link>
          <Link to={`${ROUTES.SIGNUP}?role=employer`} className="hover:text-brand-600 transition-colors">
            For employers
          </Link>
        </nav>

        {/* Action Buttons */}
        <div className="hidden items-center gap-3 lg:flex">
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <Link
                to={dashboardRoute}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-medium transition-colors"
              >
                <div className="w-7 h-7 rounded-lg bg-brand-600 text-white flex items-center justify-center text-xs font-bold">
                  {displayName[0]?.toUpperCase() || 'U'}
                </div>
                <span className="max-w-[120px] truncate">{displayName}</span>
              </Link>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSignOut}
                leftIcon={<LogOut className="w-4 h-4" />}
                title="Log Out"
              >
                Sign Out
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to={ROUTES.LOGIN}>
                <Button variant="ghost" size="sm" leftIcon={<User className="w-4 h-4" />}>
                  Login
                </Button>
              </Link>
              <Link to={ROUTES.SIGNUP}>
                <Button
                  variant="primary"
                  size="sm"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                  className="rounded-xl px-4 py-2 font-semibold"
                >
                  Register Free
                </Button>
              </Link>
            </div>
          )}
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 lg:hidden"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMobileMenuOpen((open) => !open)}
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div id="mobile-navigation" className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-1 text-sm font-semibold text-slate-700">
            <Link to={ROUTES.PUBLIC_JOBS} onClick={closeMobileMenu} className="rounded-lg px-3 py-2.5 hover:bg-slate-50">
              Jobs
            </Link>
            <Link to={`${ROUTES.HOME}#companies`} onClick={closeMobileMenu} className="rounded-lg px-3 py-2.5 hover:bg-slate-50">
              Companies
            </Link>
            <Link to={`${ROUTES.SIGNUP}?role=employer`} onClick={closeMobileMenu} className="rounded-lg px-3 py-2.5 hover:bg-slate-50">
              For employers
            </Link>
          </nav>
          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
            {isAuthenticated ? (
              <>
                <Link to={dashboardRoute} onClick={closeMobileMenu} className="inline-flex min-h-11 min-w-0 items-center justify-center truncate rounded-xl bg-slate-100 px-3 text-sm font-semibold text-slate-800 hover:bg-slate-200">
                  {displayName}
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleSignOut}
                  leftIcon={<LogOut className="h-4 w-4" />}
                >
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <Link to={ROUTES.LOGIN} onClick={closeMobileMenu}>
                  <Button variant="ghost" fullWidth leftIcon={<User className="h-4 w-4" />}>
                    Login
                  </Button>
                </Link>
                <Link to={ROUTES.SIGNUP} onClick={closeMobileMenu}>
                  <Button variant="primary" fullWidth rightIcon={<ArrowRight className="h-4 w-4" />}>
                    Register
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
      {signOutError && <p role="alert" className="border-t border-rose-200 bg-rose-50 px-4 py-2 text-center text-xs text-rose-700">{signOutError}</p>}
    </header>
  );
};

export default Navbar;
