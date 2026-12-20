import { ZodError } from 'zod';

export const extractZodErrors = (error: unknown): Record<string, string> => {
  if (error instanceof ZodError) {
    const errorMap: Record<string, string> = {};
    for (const issue of error.issues) {
      const field = issue.path[0];
      if (field && !errorMap[String(field)]) {
        errorMap[String(field)] = issue.message;
      }
    }
    return errorMap;
  }
  return {};
};

export const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === 'string') {
    return error;
  }
  if (typeof error === 'object' && error !== null && 'message' in error) {
    return String((error as { message: unknown }).message);
  }
  return 'An unexpected error occurred. Please try again.';
};
