import { apiClient } from './api.client';
import type { SignupInput, LoginInput, VerifyOtpInput, ResendOtpInput, AuthResult, AuthenticatedSession } from '../types/types.auth';
import type { ApiMessageResponse } from '../types/types.common';

export const authService = {
  async signup(data: SignupInput, turnstileToken?: string): Promise<ApiMessageResponse> {
    return apiClient.post<ApiMessageResponse>('/auth/signup', { ...data, turnstileToken }, false);
  },

  async login(data: LoginInput): Promise<AuthResult> {
    return apiClient.post<AuthResult>('/auth/login', data, false);
  },

  async getSession(): Promise<AuthenticatedSession> {
    return apiClient.get<AuthenticatedSession>('/auth/me', true);
  },

  async verifyOtp(data: VerifyOtpInput): Promise<AuthResult> {
    return apiClient.post<AuthResult>('/auth/verify-otp', data, false);
  },

  async resendOtp(data: ResendOtpInput): Promise<ApiMessageResponse> {
    return apiClient.post<ApiMessageResponse>('/auth/resend-otp', data, false);
  },

  async logout(): Promise<void> {
    await apiClient.post<void>('/auth/logout', undefined, false);
  },
};
