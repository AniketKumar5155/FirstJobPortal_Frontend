import { z } from 'zod';
import {
  EMPLOYMENT_TYPES,
  PASSWORD_MAX_BYTES,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  WORK_MODES,
} from '../types/constant.types';

export const jobInputSchema = z.object({
  title: z.string().trim().min(3, 'Job title must have at least 3 characters').max(200),
  description: z.string().trim().min(30, 'Describe the role in at least 30 characters').max(20000),
  location: z.string().trim().min(2, 'Location is required').max(200),
  employmentType: z.enum(EMPLOYMENT_TYPES),
  workMode: z.enum(WORK_MODES),
  experienceMin: z.number().min(0).max(60),
  experienceMax: z.number().min(0).max(60).nullable(),
  salaryMin: z.number().int().min(0).nullable(),
  salaryMax: z.number().int().min(0).nullable(),
  status: z.enum(['draft', 'pending']),
}).superRefine((job, context) => {
  if (job.experienceMax !== null && job.experienceMax < job.experienceMin) {
    context.addIssue({ code: 'custom', path: ['experienceMax'], message: 'Maximum experience must be at least minimum' });
  }
  if (job.salaryMin !== null && job.salaryMax !== null && job.salaryMax < job.salaryMin) {
    context.addIssue({ code: 'custom', path: ['salaryMax'], message: 'Maximum salary must be at least minimum' });
  }
});

export const companyProfileSchema = z.object({
  name: z.string().trim().min(2).max(200),
  website: z.string().trim().max(255).url('Enter a valid website URL').or(z.literal('')),
  industry: z.string().trim().max(120),
  description: z.string().trim().max(5000),
  location: z.string().trim().max(200),
});

export const createAdminSchema = z.object({
  fullName: z.string().trim().min(2).max(150),
  email: z.string().trim().toLowerCase().email().max(255),
  password: z.string()
    .min(PASSWORD_MIN_LENGTH)
    .max(PASSWORD_MAX_LENGTH)
    .refine((value) => new TextEncoder().encode(value).length <= PASSWORD_MAX_BYTES, 'Password is too long'),
});
