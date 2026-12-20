import { create } from 'zustand';
import type { StoreState } from '../types/types.store';
import type { EducationInput } from '../types/types.onboarding';
import type { OnboardingStatusResponse } from '../types/types.onboarding';
import { storage } from '../utils/utils.storage';
import { AUTH_SESSION_EXPIRED_EVENT } from '../types/constant.types';

const initialEmail = storage.getEmail() || '';
const initialRole = storage.getRole();
const USER_ROLES = ['seeker', 'employer', 'admin', 'superadmin'] as const;
const initialUserRole = USER_ROLES.find((role) => role === initialRole) ?? null;

export const useStore = create<StoreState>((set) => ({
  // Auth state
  email: initialEmail,
  authUserId: null,
  userRole: initialUserRole,
  profileName: '',
  isSessionLoaded: false,
  isAuthenticated: !!initialUserRole,

  // Onboarding profile state
  nextStep: 'profile',
  fullName: '',

  // Education state
  highestQualification: '',
  institutionName: '',
  academicScore: '',
  scoreType: 'percentage',

  // Experience state
  hasWorkExperience: null,
  companyName: '',
  role: '',
  stipend: '',
  responsibilities: '',

  // Resume state
  resumeFile: null,
  resumeFileName: null,
  resumeUploaded: false,
  isComplete: false,

  // Global UI state
  isLoading: false,
  error: null,
  isOnboardingLoaded: false,

  // Actions
  setEmail: (email: string) => {
    storage.setEmail(email);
    set({ email, error: null });
  },

  setAuthenticatedRole: (auth) => {
    storage.setRole(auth.role);
    set({
      userRole: auth.role,
      isAuthenticated: true,
      isSessionLoaded: false,
      error: null,
    });
  },

  setSession: (session) => {
    storage.setEmail(session.email);
    storage.setRole(session.role);
    set({
      email: session.email,
      authUserId: session.userId,
      userRole: session.role,
      profileName: session.fullName ?? '',
      isAuthenticated: true,
      isSessionLoaded: true,
      error: null,
    });
  },

  setProfile: (fullName: string) => {
    set({ fullName, error: null });
  },

  hydrateOnboarding: (status: OnboardingStatusResponse) => {
    set({
      fullName: status.fullName ?? '',
      nextStep: status.nextStep,
      highestQualification: status.education?.highestQualification ?? '',
      institutionName: status.education?.institutionName ?? '',
      academicScore: status.education?.academicScore ?? '',
      scoreType: status.education?.scoreType ?? 'percentage',
      hasWorkExperience: status.hasWorkExperience,
      companyName: status.experience?.companyName ?? '',
      role: status.experience?.role ?? '',
      stipend: status.experience?.stipend ?? '',
      responsibilities: status.experience?.responsibilities ?? '',
      resumeFile: null,
      resumeFileName: status.resumeUploaded ? 'Resume on file' : null,
      resumeUploaded: status.resumeUploaded,
      isComplete: status.nextStep === 'complete',
      isOnboardingLoaded: true,
      error: null,
    });
  },

  setEducation: (education: EducationInput) => {
    set({
      highestQualification: education.highestQualification,
      institutionName: education.institutionName,
      academicScore: education.academicScore,
      scoreType: education.scoreType,
      error: null,
    });
  },

  setHasWorkExperience: (hasExperience: boolean) => {
    set({
      hasWorkExperience: hasExperience,
      // If no experience, clear details
      ...(hasExperience
        ? {}
        : {
            companyName: '',
            role: '',
            stipend: '',
            responsibilities: '',
          }),
      error: null,
    });
  },

  setExperienceDetails: (details) => {
    set({
      hasWorkExperience: true,
      companyName: details.companyName,
      role: details.role,
      stipend: details.stipend ?? '',
      responsibilities: details.responsibilities,
      error: null,
    });
  },

  setResume: (file: File | null, fileName: string | null, uploaded = false) => {
    set({
      resumeFile: file,
      resumeFileName: fileName,
      resumeUploaded: uploaded,
      isComplete: uploaded,
      nextStep: uploaded ? 'complete' : 'resume',
      isOnboardingLoaded: true,
      error: null,
    });
  },

  resetOnboarding: () => {
    storage.clearAll();
    set({
      email: '',
      authUserId: null,
      userRole: null,
      profileName: '',
      isSessionLoaded: false,
      isAuthenticated: false,
      fullName: '',
      nextStep: 'profile',
      highestQualification: '',
      institutionName: '',
      academicScore: '',
      scoreType: 'percentage',
      hasWorkExperience: null,
      companyName: '',
      role: '',
      stipend: '',
      responsibilities: '',
      resumeFile: null,
      resumeFileName: null,
      resumeUploaded: false,
      isComplete: false,
      isOnboardingLoaded: false,
      isLoading: false,
      error: null,
    });
  },

  clearError: () => set({ error: null }),
  setError: (error: string | null) => set({ error }),
  setIsLoading: (isLoading: boolean) => set({ isLoading }),
}));

if (typeof window !== 'undefined') {
  window.addEventListener(AUTH_SESSION_EXPIRED_EVENT, () => {
    useStore.getState().resetOnboarding();
  });
}

export default useStore;
