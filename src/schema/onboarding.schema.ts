import { z } from 'zod';
import { RESUME_MAX_SIZE_BYTES, SCORE_TYPES } from '../types/constant.types';

export const profileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, 'Full name is required')
    .max(150, 'Full name cannot exceed 150 characters'),
});

export const educationSchema = z
  .object({
    highestQualification: z
      .string()
      .trim()
      .min(1, 'Highest qualification is required')
      .max(100, 'Qualification cannot exceed 100 characters'),
    institutionName: z
      .string()
      .trim()
      .min(1, 'School / College / Institution name is required')
      .max(200, 'Institution name cannot exceed 200 characters'),
    academicScore: z
      .number({ invalid_type_error: 'Score must be a valid number' })
      .min(0, 'Score cannot be negative')
      .max(1000, 'Score is too high'),
    scoreType: z.enum(SCORE_TYPES, {
      required_error: 'Please select a score type',
    }),
  })
  .superRefine((education, context) => {
    if (education.scoreType === 'percentage' && education.academicScore > 100) {
      context.addIssue({
        code: 'custom',
        path: ['academicScore'],
        message: 'Percentage cannot be greater than 100',
      });
    }
    if (education.scoreType === 'cgpa' && education.academicScore > 10) {
      context.addIssue({
        code: 'custom',
        path: ['academicScore'],
        message: 'CGPA cannot be greater than 10',
      });
    }
  });

export const experienceDetailsSchema = z.object({
  companyName: z
    .string()
    .trim()
    .min(1, 'Company name is required')
    .max(200, 'Company name cannot exceed 200 characters'),
  role: z
    .string()
    .trim()
    .min(1, 'Role or job title is required')
    .max(150, 'Role cannot exceed 150 characters'),
  stipend: z
    .number({ invalid_type_error: 'Stipend must be a number' })
    .min(0, 'Stipend cannot be negative')
    .max(999999999, 'Stipend exceeds maximum allowed value')
    .optional(),
  responsibilities: z
    .string()
    .trim()
    .min(5, 'Please provide at least a brief summary of what you did')
    .max(5000, 'Responsibilities cannot exceed 5000 characters'),
});

export const resumeSchema = z.object({
  file: z
    .instanceof(File, { message: 'Please select a resume file' })
    .refine((file) => file.size <= RESUME_MAX_SIZE_BYTES, {
      message: `Resume file size must be less than or equal to ${RESUME_MAX_SIZE_BYTES / (1024 * 1024)} MB`,
    })
    .refine((file) => file.type === 'application/pdf', {
      message: 'Only PDF format is accepted',
    }),
});

export type ProfileSchemaType = z.infer<typeof profileSchema>;
export type EducationSchemaType = z.infer<typeof educationSchema>;
export type ExperienceDetailsSchemaType = z.infer<typeof experienceDetailsSchema>;
export type ResumeSchemaType = z.infer<typeof resumeSchema>;
