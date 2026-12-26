import React from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle,
  Briefcase,
  GraduationCap,
  FileText,
  User,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { ROUTES } from '../../routes/routes.config';
import { useStore } from '../../store/useStore';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { formatCurrency } from '../../utils/utils.formatters';

export const OnboardingCompletePage: React.FC = () => {
  const {
    fullName,
    email,
    highestQualification,
    institutionName,
    academicScore,
    scoreType,
    hasWorkExperience,
    companyName,
    role,
    stipend,
    resumeFileName,
  } = useStore();

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-50/50 via-slate-50 to-slate-100 py-12 px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center">
      <div className="max-w-2xl w-full bg-white rounded-3xl border border-slate-200/80 shadow-2xl shadow-brand-500/5 p-6 sm:p-10 fade-in">
        {/* Celebration Header */}
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle className="w-9 h-9 stroke-[2.5]" />
          </div>
          <Badge variant="success" size="md">
            Seeker profile complete
          </Badge>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Welcome aboard, {fullName || 'Candidate'}!
          </h1>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Your profile details and resume are saved. You can now continue exploring opportunities with First Job Portal.
          </p>
        </div>

        {/* Profile Summary Card */}
        <div className="mt-8 rounded-2xl bg-slate-50 border border-slate-200/80 p-5 sm:p-6 space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Profile Summary Overview
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
            {/* Identity */}
            <div className="flex items-start gap-3 p-3 bg-white rounded-xl border border-slate-100">
              <User className="w-5 h-5 text-brand-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-slate-400 text-[11px] font-semibold">Full Name &amp; Contact</p>
                <p className="font-bold text-slate-900">{fullName || 'Not specified'}</p>
                <p className="text-slate-500 text-xs">{email}</p>
              </div>
            </div>

            {/* Education */}
            <div className="flex items-start gap-3 p-3 bg-white rounded-xl border border-slate-100">
              <GraduationCap className="w-5 h-5 text-brand-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-slate-400 text-[11px] font-semibold">Education &amp; Score</p>
                <p className="font-bold text-slate-900 line-clamp-1">{highestQualification || 'Not added'}</p>
                <p className="text-slate-500 text-xs">
                  {institutionName} • {academicScore ? `${academicScore} (${scoreType.toUpperCase()})` : ''}
                </p>
              </div>
            </div>

            {/* Experience */}
            <div className="flex items-start gap-3 p-3 bg-white rounded-xl border border-slate-100">
              <Briefcase className="w-5 h-5 text-brand-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-slate-400 text-[11px] font-semibold">Experience Details</p>
                {hasWorkExperience ? (
                  <>
                    <p className="font-bold text-slate-900">{role || 'Role specified'}</p>
                    <p className="text-slate-500 text-xs">
                      {companyName} {stipend ? `• ${formatCurrency(stipend)}` : ''}
                    </p>
                  </>
                ) : (
                  <p className="font-bold text-slate-700">Fresher / No prior experience</p>
                )}
              </div>
            </div>

            {/* Resume */}
            <div className="flex items-start gap-3 p-3 bg-white rounded-xl border border-slate-100">
              <FileText className="w-5 h-5 text-brand-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-slate-400 text-[11px] font-semibold">Uploaded Resume</p>
                <p className="font-bold text-slate-900 truncate max-w-[170px]">
                  {resumeFileName || 'resume.pdf'}
                </p>
                <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wide">
                  Verified PDF
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Next Actions */}
        <div className="mt-8 flex flex-col sm:flex-row gap-3">
          <Link to={ROUTES.HOME} className="flex-1">
            <Button
              size="lg"
              variant="primary"
              fullWidth
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Back to First Job Portal
            </Button>
          </Link>
          <Link to={ROUTES.ONBOARDING_PROFILE} className="sm:w-auto">
            <Button size="lg" variant="outline" fullWidth leftIcon={<ExternalLink className="w-4 h-4" />}>
              Edit Profile
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OnboardingCompletePage;
