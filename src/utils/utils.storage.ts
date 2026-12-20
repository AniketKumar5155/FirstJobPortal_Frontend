const EMAIL_KEY = 'first_job_user_email';
const ROLE_KEY = 'first_job_user_role';

export const storage = {
  getRole: (): string | null => {
    try {
      return localStorage.getItem(ROLE_KEY);
    } catch {
      return null;
    }
  },

  setRole: (role: string): void => {
    try {
      localStorage.setItem(ROLE_KEY, role);
    } catch (error) {
      console.error('Failed to save account role to localStorage', error);
    }
  },

  getEmail: (): string | null => {
    try {
      return localStorage.getItem(EMAIL_KEY);
    } catch {
      return null;
    }
  },

  setEmail: (email: string): void => {
    try {
      localStorage.setItem(EMAIL_KEY, email);
    } catch (e) {
      console.error('Failed to save email to localStorage', e);
    }
  },

  clearAll: (): void => {
    try {
      localStorage.removeItem('first_job_access_token');
      localStorage.removeItem(EMAIL_KEY);
      localStorage.removeItem(ROLE_KEY);
    } catch (e) {
      console.error('Failed to clear storage', e);
    }
  },
};
