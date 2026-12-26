import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { ROUTES } from './routes.config';

// Pages
import HomePage from '../pages/home/HomePage';
import SignupPage from '../pages/auth/SignupPage';
import LoginPage from '../pages/auth/LoginPage';
import OtpPage from '../pages/auth/OtpPage';
import ProfilePage from '../pages/onboarding/ProfilePage';
import EducationPage from '../pages/onboarding/EducationPage';
import ExperienceCheckPage from '../pages/onboarding/ExperienceCheckPage';
import ExperienceDetailsPage from '../pages/onboarding/ExperienceDetailsPage';
import ResumePage from '../pages/onboarding/ResumePage';
import OnboardingCompletePage from '../pages/onboarding/OnboardingCompletePage';
import NotFoundPage from '../pages/not-found/NotFoundPage';
import { OnboardingRedirect, RequireComplete, RequireRole, RequireSeeker, RequireSession } from './seeker.routes';
import SeekerDashboardPage from '../pages/seeker/SeekerDashboardPage';
import JobsPage from '../pages/seeker/JobsPage';
import ApplicationsPage from '../pages/seeker/ApplicationsPage';
import EmployerDashboardPage from '../pages/employer/EmployerDashboardPage';
import EmployerJobsPage from '../pages/employer/EmployerJobsPage';
import EmployerApplicationsPage from '../pages/employer/EmployerApplicationsPage';
import EmployerCandidatesPage from '../pages/employer/EmployerCandidatesPage';
import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import AdminConsolePage from '../pages/admin/AdminConsolePage';
import LegalPage from '../pages/legal/LegalPage';
import EmployerPremiumPage from '../pages/employer/EmployerPremiumPage';
import EmployerCandidateProfilePage from '../pages/employer/EmployerCandidateProfilePage';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Home Route */}
      <Route path={ROUTES.HOME} element={<HomePage />} />
      <Route path={ROUTES.PUBLIC_JOBS} element={<JobsPage publicMode />} />
      <Route path={ROUTES.TERMS} element={<LegalPage document="terms" />} />
      <Route path={ROUTES.REFUND_POLICY} element={<LegalPage document="refund" />} />
      <Route path={ROUTES.PRIVACY_POLICY} element={<LegalPage document="privacy" />} />

      {/* Auth & Signup Step 1 & 2 */}
      <Route path={ROUTES.LOGIN} element={<LoginPage />} />
      <Route path={ROUTES.SIGNUP} element={<SignupPage />} />
      <Route path={ROUTES.OTP} element={<OtpPage />} />

      <Route element={<RequireSession />}>
        <Route element={<RequireRole roles={['seeker']} />}>
          <Route element={<RequireSeeker />}>
            <Route path={ROUTES.ONBOARDING} element={<OnboardingRedirect />} />
            <Route path={ROUTES.ONBOARDING_PROFILE} element={<ProfilePage />} />
            <Route path={ROUTES.ONBOARDING_EDUCATION} element={<EducationPage />} />
            <Route path={ROUTES.ONBOARDING_EXPERIENCE_CHECK} element={<ExperienceCheckPage />} />
            <Route path={ROUTES.ONBOARDING_EXPERIENCE_DETAILS} element={<ExperienceDetailsPage />} />
            <Route path={ROUTES.ONBOARDING_RESUME} element={<ResumePage />} />
            <Route element={<RequireComplete />}>
              <Route path={ROUTES.ONBOARDING_COMPLETE} element={<OnboardingCompletePage />} />
              <Route path={ROUTES.SEEKER_DASHBOARD} element={<SeekerDashboardPage />} />
              <Route path={ROUTES.JOBS} element={<JobsPage />} />
              <Route path={ROUTES.SEEKER_APPLICATIONS} element={<ApplicationsPage />} />
            </Route>
          </Route>
        </Route>
        <Route element={<RequireRole roles={['employer']} />}>
          <Route path={ROUTES.EMPLOYER_DASHBOARD} element={<EmployerDashboardPage />} />
          <Route path={ROUTES.EMPLOYER_JOBS} element={<EmployerJobsPage />} />
          <Route path={ROUTES.EMPLOYER_APPLICATIONS} element={<EmployerApplicationsPage />} />
          <Route path={ROUTES.EMPLOYER_CANDIDATES} element={<EmployerCandidatesPage />} />
          <Route path="/employer/candidates/:candidateId" element={<EmployerCandidateProfilePage />} />
          <Route path={ROUTES.EMPLOYER_PREMIUM} element={<EmployerPremiumPage />} />
        </Route>
        <Route element={<RequireRole roles={['admin', 'superadmin']} />}>
          <Route path={ROUTES.ADMIN_DASHBOARD} element={<AdminDashboardPage role="admin" />} />
          <Route path={ROUTES.SUPERADMIN_DASHBOARD} element={<AdminDashboardPage role="superadmin" />} />
          <Route path={ROUTES.ADMIN_CONSOLE} element={<AdminConsolePage />} />
        </Route>
      </Route>

      {/* 404 Route */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

export default AppRoutes;
