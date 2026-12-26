import type { OnboardingNextStep } from '../types/constant.types';
import type { UserRole } from '../types/constant.types';

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  OTP: '/signup/otp',
  ONBOARDING: '/onboarding',
  ONBOARDING_PROFILE: '/onboarding/profile',
  ONBOARDING_EDUCATION: '/onboarding/education',
  ONBOARDING_EXPERIENCE_CHECK: '/onboarding/experience',
  ONBOARDING_EXPERIENCE_DETAILS: '/onboarding/experience/details',
  ONBOARDING_RESUME: '/onboarding/resume',
  ONBOARDING_COMPLETE: '/onboarding/complete',
  SEEKER_DASHBOARD: '/seeker/dashboard',
  JOBS: '/jobs',
  PUBLIC_JOBS: '/careers',
  TERMS: '/terms-of-use',
  REFUND_POLICY: '/refund-policy',
  PRIVACY_POLICY: '/privacy-policy',
  SEEKER_APPLICATIONS: '/seeker/applications',
  EMPLOYER_DASHBOARD: '/employer/dashboard',
  EMPLOYER_JOBS: '/employer/jobs',
  EMPLOYER_APPLICATIONS: '/employer/applications',
  EMPLOYER_CANDIDATES: '/employer/candidates',
  EMPLOYER_CANDIDATE_PROFILE: '/employer/candidates/:candidateId',
  EMPLOYER_PREMIUM: '/employer/premium',
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_CONSOLE: '/admin/console',
  SUPERADMIN_DASHBOARD: '/superadmin/dashboard',
} as const;

export const ROLE_HOME_ROUTES: Record<UserRole, string> = {
  seeker: ROUTES.SEEKER_DASHBOARD,
  employer: ROUTES.EMPLOYER_DASHBOARD,
  admin: ROUTES.ADMIN_DASHBOARD,
  superadmin: ROUTES.SUPERADMIN_DASHBOARD,
};

export const ONBOARDING_STEP_ROUTES: Record<OnboardingNextStep, string> = {
  profile: ROUTES.ONBOARDING_PROFILE,
  education: ROUTES.ONBOARDING_EDUCATION,
  'experience-check': ROUTES.ONBOARDING_EXPERIENCE_CHECK,
  'experience-details': ROUTES.ONBOARDING_EXPERIENCE_DETAILS,
  resume: ROUTES.ONBOARDING_RESUME,
  complete: ROUTES.ONBOARDING_COMPLETE,
};
