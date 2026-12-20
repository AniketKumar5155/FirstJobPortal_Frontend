import { z } from 'zod';
import {
  EMAIL_MAX_LENGTH,
  OTP_DIGIT_COUNT,
  PASSWORD_MAX_BYTES,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  PUBLIC_SIGNUP_ROLES,
  SEEKER_ROLE,
} from '../types/constant.types';

export const emailSchema = z
  .string()
  .trim()
  .min(1, 'Email is required')
  .email('Please enter a valid email address')
  .max(EMAIL_MAX_LENGTH, `Email cannot exceed ${EMAIL_MAX_LENGTH} characters`);

export const passwordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters long`)
  .max(PASSWORD_MAX_LENGTH, `Password cannot exceed ${PASSWORD_MAX_LENGTH} characters`)
  .refine((value) => new TextEncoder().encode(value).length <= PASSWORD_MAX_BYTES, 'Password is too long');

export const signupSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  role: z.enum(PUBLIC_SIGNUP_ROLES).default(SEEKER_ROLE),
  companyName: z.string().trim().min(2, 'Company name must have at least 2 characters').max(200).optional(),
}).superRefine((input, context) => {
  if (input.role === 'employer' && !input.companyName) {
    context.addIssue({
      code: 'custom',
      path: ['companyName'],
      message: 'Company name is required for employer registration',
    });
  }
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string()
    .min(1, 'Password is required')
    .max(PASSWORD_MAX_LENGTH, `Password cannot exceed ${PASSWORD_MAX_LENGTH} characters`)
    .refine((value) => new TextEncoder().encode(value).length <= PASSWORD_MAX_BYTES, 'Password is too long'),
});

export const verifyOtpSchema = z.object({
  email: emailSchema,
  otp: z
    .string()
    .trim()
    .length(OTP_DIGIT_COUNT, `Verification code must be ${OTP_DIGIT_COUNT} digits`)
    .regex(new RegExp(`^\\d{${OTP_DIGIT_COUNT}}$`), `Enter the ${OTP_DIGIT_COUNT}-digit verification code`),
});

export const resendOtpSchema = z.object({
  email: emailSchema,
});

export const loginSchemaType = loginSchema;

export type SignupSchemaType = z.infer<typeof signupSchema>;
export type VerifyOtpSchemaType = z.infer<typeof verifyOtpSchema>;
export type ResendOtpSchemaType = z.infer<typeof resendOtpSchema>;
