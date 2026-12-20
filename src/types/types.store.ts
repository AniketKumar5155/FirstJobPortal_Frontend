import type { AuthState, AuthenticatedSession, AuthResult } from './types.auth';
import type { OnboardingState, EducationInput, OnboardingStatusResponse } from './types.onboarding';

export interface StoreState extends AuthState, OnboardingState {
  // Loading & error tracking
  isLoading: boolean;
  error: string | null;
  isOnboardingLoaded: boolean;

  // Actions
  setEmail: (email: string) => void;
  setAuthenticatedRole: (auth: AuthResult) => void;
  setSession: (session: AuthenticatedSession) => void;
  setProfile: (fullName: string) => void;
  hydrateOnboarding: (status: OnboardingStatusResponse) => void;
  setEducation: (education: EducationInput) => void;
  setHasWorkExperience: (hasExperience: boolean) => void;
  setExperienceDetails: (details: {
    companyName: string;
    role: string;
    stipend?: number | '';
    responsibilities: string;
  }) => void;
  setResume: (file: File | null, fileName: string | null, uploaded?: boolean) => void;
  resetOnboarding: () => void;
  clearError: () => void;
  setError: (error: string | null) => void;
  setIsLoading: (loading: boolean) => void;
}
