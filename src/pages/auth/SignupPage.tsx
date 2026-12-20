import React, { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Briefcase } from 'lucide-react';
import { OnboardingLayout } from '../../components/layout/OnboardingLayout';
import { InputField } from '../../components/common/InputField';
import { Button } from '../../components/common/Button';
import { ROUTES } from '../../routes/routes.config';
import { useStore } from '../../store/useStore';
import { signupSchema } from '../../schema/auth.schema';
import { authService } from '../../services/auth.service';
import { extractZodErrors, getErrorMessage } from '../../utils/utils.validation';
import type { SignupInput } from '../../types/types.auth';
import { EMPLOYER_ROLE, SEEKER_ROLE } from '../../types/constant.types';

export const SignupPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setEmail, setIsLoading, isLoading, error: storeError, setError } = useStore();

  const [formData, setFormData] = useState<SignupInput>({
    email: '',
    password: '',
    role: searchParams.get('role') === EMPLOYER_ROLE ? EMPLOYER_ROLE : SEEKER_ROLE,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setError(null);

    // Validate with Zod
    const result = signupSchema.safeParse(formData);
    if (!result.success) {
      setErrors(extractZodErrors(result.error));
      return;
    }

    try {
      setIsLoading(true);
      await authService.signup(result.data);
      setEmail(result.data.email);
      // Move to Step 2: OTP verification page
      navigate(ROUTES.OTP);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <OnboardingLayout
      currentStep="signup"
      accountLabel={formData.role === EMPLOYER_ROLE ? 'Employer account' : 'Seeker account'}
      showProgress={formData.role === SEEKER_ROLE}
      title={formData.role === EMPLOYER_ROLE ? 'Create your employer account' : 'Create your seeker account'}
      subtitle="Enter your account details. Employer accounts include a company profile and are reviewed before job listings can go live."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {storeError && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {storeError}
          </div>
        )}

        <div className="space-y-2">
          <label htmlFor="signup-role" className="block text-sm font-semibold text-slate-700">
            I’m joining as
          </label>
          <select
            id="signup-role"
            value={formData.role}
            onChange={(event) => {
              const role = event.target.value as SignupInput['role'];
              setFormData((previous) => {
                const next = { ...previous, role };
                if (role === SEEKER_ROLE) delete next.companyName;
                return next;
              });
              setErrors({});
            }}
            className="block w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value={SEEKER_ROLE}>Job seeker</option>
            <option value={EMPLOYER_ROLE}>Employer</option>
          </select>
        </div>

        {formData.role === EMPLOYER_ROLE && (
          <InputField
            label="Company name"
            name="companyName"
            required
            placeholder="Your registered company name"
            value={formData.companyName ?? ''}
            onChange={(event) => {
              setFormData((previous) => ({ ...previous, companyName: event.target.value }));
              if (errors.companyName) setErrors((previous) => ({ ...previous, companyName: '' }));
            }}
            error={errors.companyName}
            leftIcon={<Briefcase className="h-4 w-4" />}
            autoComplete="organization"
          />
        )}

        <InputField
          label="Email address"
          type="email"
          name="email"
          required
          placeholder="name@example.com"
          value={formData.email}
          onChange={handleChange}
          error={errors.email}
          leftIcon={<Mail className="w-4 h-4" />}
          autoFocus
          autoComplete="email"
        />

        <InputField
          label="Password"
          type={showPassword ? 'text' : 'password'}
          name="password"
          required
          placeholder="Minimum 8 characters"
          value={formData.password}
          onChange={handleChange}
          error={errors.password}
          helperText="Use at least 8 characters"
          leftIcon={<Lock className="w-4 h-4" />}
          autoComplete="new-password"
          rightIcon={
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-slate-400 hover:text-slate-600 focus:outline-none"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          }
        />

        <div className="pt-2">
          <Button
            type="submit"
            size="lg"
            fullWidth
            isLoading={isLoading}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Continue to Verification
          </Button>
        </div>

        <p className="text-center text-xs text-slate-500 pt-2">
          Already have an account?{' '}
          <Link to={ROUTES.LOGIN} className="text-brand-600 font-semibold hover:underline">
            Sign In
          </Link>
        </p>
      </form>
    </OnboardingLayout>
  );
};

export default SignupPage;
