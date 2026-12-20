export const SEEKER_ROLE = 'seeker' as const;
export const EMPLOYER_ROLE = 'employer' as const;
export const ADMIN_ROLE = 'admin' as const;
export const SUPERADMIN_ROLE = 'superadmin' as const;
export const USER_ROLES = [SEEKER_ROLE, EMPLOYER_ROLE, ADMIN_ROLE, SUPERADMIN_ROLE] as const;
export type UserRole = (typeof USER_ROLES)[number];
export const PUBLIC_SIGNUP_ROLES = [SEEKER_ROLE, EMPLOYER_ROLE] as const;
export type PublicSignupRole = (typeof PUBLIC_SIGNUP_ROLES)[number];

export const COMPANY_STATUSES = ['pending', 'approved', 'rejected'] as const;
export type CompanyStatus = (typeof COMPANY_STATUSES)[number];
export const JOB_STATUSES = ['draft', 'pending', 'approved', 'rejected', 'closed'] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];
export const APPLICATION_STATUSES = [
  'applied',
  'shortlisted',
  'interview',
  'rejected',
  'hired',
  'withdrawn',
] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];
export const EMPLOYER_APPLICATION_STATUSES = ['shortlisted', 'interview', 'rejected', 'hired'] as const;
export const EMPLOYMENT_TYPES = ['full-time', 'part-time', 'contract', 'internship'] as const;
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];
export const WORK_MODES = ['onsite', 'hybrid', 'remote'] as const;
export type WorkMode = (typeof WORK_MODES)[number];

export const SCORE_TYPES = ['percentage', 'cgpa', 'marks'] as const;
export type ScoreType = (typeof SCORE_TYPES)[number];

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 50;
export const PASSWORD_MAX_BYTES = 72;
export const EMAIL_MAX_LENGTH = 255;
export const OTP_DIGIT_COUNT = 6;
export const RESUME_MAX_SIZE_BYTES = 5 * 1024 * 1024;
export const AUTH_SESSION_EXPIRED_EVENT = 'first-job:session-expired';

export const ONBOARDING_STEPS = [
  'signup',
  'otp',
  'profile',
  'education',
  'experience-check',
  'experience-details',
  'resume',
  'complete',
] as const;
export type OnboardingStep = (typeof ONBOARDING_STEPS)[number];

export const ONBOARDING_NEXT_STEPS = [
  'profile',
  'education',
  'experience-check',
  'experience-details',
  'resume',
  'complete',
] as const;
export type OnboardingNextStep = (typeof ONBOARDING_NEXT_STEPS)[number];
