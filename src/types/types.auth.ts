import type { PublicSignupRole, UserRole } from './constant.types';

export interface SignupInput {
  email: string;
  password: string;
  role: PublicSignupRole;
  companyName?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface VerifyOtpInput {
  email: string;
  otp: string;
}

export interface ResendOtpInput {
  email: string;
}

export interface AuthResult {
  role: UserRole;
}

export interface AuthenticatedSession {
  userId: string;
  email: string;
  role: UserRole;
  fullName: string | null;
}

export interface AuthState {
  email: string;
  authUserId: string | null;
  userRole: UserRole | null;
  profileName: string;
  isSessionLoaded: boolean;
  isAuthenticated: boolean;
}
