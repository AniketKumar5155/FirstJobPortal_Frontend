import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, User, LogOut, ArrowRight } from 'lucide-react';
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

  const handleSignOut = async () => {
    setSignOutError('');
    try {
      await authService.logout();
      resetOnboarding();
      navigate(ROUTES.HOME);
    } catch (error) {
      setSignOutError(getErrorMessage(error));
    }
  };

  const displayName = profileName || fullName || email.split('@')[0] || 'My Account';
  const dashboardRoute = userRole ? ROLE_HOME_ROUTES[userRole] : ROUTES.LOGIN;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to={ROUTES.HOME} className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-700 via-brand-600 to-brand-500 flex items-center justify-center text-white shadow-md shadow-brand-500/20 group-hover:scale-105 transition-transform">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <span className="text-2xl font-black tracking-tight text-slate-900 group-hover:text-brand-600 transition-colors">
              First <span className="text-brand-600">Job</span>
            </span>
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 -mt-1">
              Careers & Talent
            </span>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600">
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
        <div className="flex items-center gap-3">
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
      </div>
      {signOutError && <p role="alert" className="border-t border-rose-200 bg-rose-50 px-4 py-2 text-center text-xs text-rose-700">{signOutError}</p>}
    </header>
  );
};

export default Navbar;
