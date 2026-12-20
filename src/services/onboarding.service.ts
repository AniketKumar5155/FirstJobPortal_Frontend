import { apiClient } from './api.client';
import type {
  ProfileInput,
  EducationInput,
  ExperienceInput,
  OnboardingStatusResponse,
} from '../types/types.onboarding';
import type { ApiMessageResponse } from '../types/types.common';

export const onboardingService = {
  async saveProfile(data: ProfileInput): Promise<ApiMessageResponse> {
    return apiClient.put<ApiMessageResponse>('/onboarding/profile', data);
  },

  async saveEducation(data: EducationInput): Promise<ApiMessageResponse> {
    return apiClient.put<ApiMessageResponse>('/onboarding/education', data);
  },

  async saveExperience(data: ExperienceInput): Promise<ApiMessageResponse> {
    return apiClient.put<ApiMessageResponse>('/onboarding/experience', data);
  },

  async uploadResume(file: File): Promise<ApiMessageResponse> {
    const formData = new FormData();
    formData.append('resume', file);
    return apiClient.post<ApiMessageResponse>('/onboarding/resume', formData, true);
  },

  async getStatus(): Promise<OnboardingStatusResponse> {
    return apiClient.get<OnboardingStatusResponse>('/onboarding', true);
  },
};
