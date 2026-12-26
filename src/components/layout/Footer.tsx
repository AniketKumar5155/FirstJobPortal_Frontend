import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Heart } from 'lucide-react';
import { ROUTES } from '../../routes/routes.config';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 text-sm border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 sm:gap-x-8 lg:grid-cols-6 xl:grid-cols-6">
          {/* Brand info */}
          <div className="col-span-2 space-y-4 sm:col-span-3 lg:col-span-2 xl:col-span-2">
            <Link to={ROUTES.HOME} className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-slate-950 via-brand-700 to-accent-600 flex items-center justify-center text-white">
                <Briefcase className="w-5 h-5" />
              </div>
              <span className="text-xl font-black text-white sm:text-2xl">
                First <span className="text-brand-500">Job</span> <span className="text-accent-500">Portal</span>
              </span>
            </Link>
            <p className="text-slate-400 text-xs sm:text-sm leading-relaxed max-w-sm">
              A focused place for job seekers and employers to connect through verified profiles and reviewed openings.
            </p>
            <div className="pt-2 text-xs text-slate-500">
              © {new Date().getFullYear()} First Job Portal. All rights reserved.
            </div>
          </div>

          {/* Column 1 */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">For Job Seekers</h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <Link to={ROUTES.SIGNUP} className="hover:text-white transition-colors">
                  Create Profile
                </Link>
              </li>
              <li>
                <Link to={ROUTES.PUBLIC_JOBS} className="hover:text-white transition-colors">
                  Search All Jobs
                </Link>
              </li>
              <li>
                <Link to={`${ROUTES.HOME}#companies`} className="hover:text-white transition-colors">
                  Hiring Companies
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2 */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">For Employers</h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <Link to={`${ROUTES.SIGNUP}?role=employer`} className="hover:text-white transition-colors">
                  Post a Job
                </Link>
              </li>
              <li>
                <Link to={ROUTES.LOGIN} className="hover:text-white transition-colors">
                  Recruiter Sign In
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3 */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Your account</h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <Link to={ROUTES.LOGIN} className="hover:text-white transition-colors">
                  Sign in
                </Link>
              </li>
              <li>
                <Link to={ROUTES.SIGNUP} className="hover:text-white transition-colors">
                  Create an account
                </Link>
              </li>
            </ul>
          </div>
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Policies</h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li><Link to={ROUTES.TERMS} className="hover:text-white transition-colors">Terms of Use</Link></li>
              <li><Link to={ROUTES.REFUND_POLICY} className="hover:text-white transition-colors">Refund Policy</Link></li>
              <li><Link to={ROUTES.PRIVACY_POLICY} className="hover:text-white transition-colors">Privacy Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>Powered By First Track Solution Technologies</p>
          <p className="flex items-center gap-1">
            Made with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> for jobseekers worldwide
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
