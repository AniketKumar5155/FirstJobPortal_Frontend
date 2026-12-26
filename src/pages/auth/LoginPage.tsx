import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { InputField } from '../../components/common/InputField';
import { OnboardingLayout } from '../../components/layout/OnboardingLayout';
import { loginSchema } from '../../schema/auth.schema';
import { authService } from '../../services/auth.service';
import { useStore } from '../../store/useStore';
import { ROUTES } from '../../routes/routes.config';
import { extractZodErrors, getErrorMessage } from '../../utils/utils.validation';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { setEmail, setAuthenticatedRole, isLoading, setIsLoading, error, setError } = useStore();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setFieldErrors({});

    const parsed = loginSchema.safeParse(formData);
    if (!parsed.success) {
      setFieldErrors(extractZodErrors(parsed.error));
      return;
    }

    try {
      setIsLoading(true);
      const auth = await authService.login(parsed.data);
      setEmail(parsed.data.email);
      setAuthenticatedRole(auth);
      const destination = {
        seeker: ROUTES.ONBOARDING,
        employer: ROUTES.EMPLOYER_DASHBOARD,
        admin: ROUTES.ADMIN_DASHBOARD,
        superadmin: ROUTES.SUPERADMIN_DASHBOARD,
      }[auth.role];
      navigate(destination, { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <OnboardingLayout
      title="Welcome back"
      subtitle="Sign in to continue building your First Job Portal seeker profile."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}
        <InputField
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          autoFocus
          required
          placeholder="name@example.com"
          value={formData.email}
          onChange={(event) => {
            setFormData((current) => ({ ...current, email: event.target.value }));
            setError(null);
          }}
          error={fieldErrors.email}
          leftIcon={<Mail className="h-4 w-4" />}
        />
        <InputField
          label="Password"
          name="password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          required
          placeholder="Enter your password"
          value={formData.password}
          onChange={(event) => {
            setFormData((current) => ({ ...current, password: event.target.value }));
            setError(null);
          }}
          error={fieldErrors.password}
          leftIcon={<Lock className="h-4 w-4" />}
          rightIcon={
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              className="text-slate-400 hover:text-slate-600"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          }
        />
        <Button
          type="submit"
          size="lg"
          fullWidth
          isLoading={isLoading}
          rightIcon={<ArrowRight className="h-4 w-4" />}
        >
          Sign in
        </Button>
        <p className="text-center text-sm text-slate-500">
          New to First Job Portal?{' '}
          <Link to={ROUTES.SIGNUP} className="font-semibold text-brand-600 hover:underline">
            Create a seeker account
          </Link>
        </p>
      </form>
    </OnboardingLayout>
  );
};

export default LoginPage;
