import type { ScoreType } from './types.common';
import type { OnboardingNextStep } from './constant.types';

export interface ProfileInput {
  fullName: string;
}

export interface EducationInput {
  highestQualification: string;
  institutionName: string;
  academicScore: number;
  scoreType: ScoreType;
}

export interface ExperienceDetails {
  companyName: string;
  role: string;
  stipend?: number;
  responsibilities: string;
}

export type ExperienceInput =
  | { hasWorkExperience: false }
  | ({ hasWorkExperience: true } & ExperienceDetails);

export interface ResumeUploadInput {
  file: File;
}

export interface OnboardingState {
  nextStep: OnboardingNextStep;
  fullName: string;
  highestQualification: string;
  institutionName: string;
  academicScore: number | '';
  scoreType: ScoreType;
  hasWorkExperience: boolean | null;
  companyName: string;
  role: string;
  stipend: number | '';
  responsibilities: string;
  resumeFile: File | null;
  resumeFileName: string | null;
  resumeUploaded: boolean;
  isComplete: boolean;
}

export interface OnboardingStatusResponse {
  fullName: string | null;
  education: {
    highestQualification: string;
    institutionName: string;
    academicScore: number;
    scoreType: ScoreType;
  } | null;
  hasWorkExperience: boolean | null;
  experience: {
    companyName: string;
    role: string;
    stipend: number | null;
    responsibilities: string;
  } | null;
  resumeUploaded: boolean;
  resumeDiscoverable: boolean;
  nextStep: OnboardingNextStep;
}
