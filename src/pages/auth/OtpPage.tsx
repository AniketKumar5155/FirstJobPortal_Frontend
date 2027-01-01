import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, ArrowRight, RotateCw, CheckCircle2 } from 'lucide-react';
import { OnboardingLayout } from '../../components/layout/OnboardingLayout';
import { InputField } from '../../components/common/InputField';
import { Button } from '../../components/common/Button';
import { ROUTES } from '../../routes/routes.config';
import { useStore } from '../../store/useStore';
import { verifyOtpSchema } from '../../schema/auth.schema';
import { authService } from '../../services/auth.service';
import { maskEmail } from '../../utils/utils.formatters';
import { extractZodErrors, getErrorMessage } from '../../utils/utils.validation';
import { OTP_DIGIT_COUNT } from '../../types/constant.types';

export const OtpPage: React.FC = () => {
  const navigate = useNavigate();
  const { email, setAuthenticatedRole, isLoading, setIsLoading, error: storeError, setError } = useStore();

  const [otp, setOtp] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [resendCooldown, setResendCooldown] = useState(60);
  const [resendSuccess, setResendSuccess] = useState<string | null>(null);

  // If user lands directly on /signup/otp without entering an email, redirect to signup
  useEffect(() => {
    if (!email) {
      navigate(ROUTES.SIGNUP, { replace: true });
    }
  }, [email, navigate]);

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const interval = setInterval(() => {
      setResendCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [resendCooldown]);

  const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, OTP_DIGIT_COUNT);
    setOtp(val);
    if (errors.otp) {
      setErrors({});
    }
    setError(null);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setError(null);

    const validation = verifyOtpSchema.safeParse({ email, otp });
    if (!validation.success) {
      setErrors(extractZodErrors(validation.error));
      return;
    }

    try {
      setIsLoading(true);
      const auth = await authService.verifyOtp({ email, otp });
      setAuthenticatedRole(auth);
      // Validated successfully -> Go to Step 3: Full Name
      navigate(ROUTES.ONBOARDING);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0) return;
    setError(null);
    setResendSuccess(null);
    try {
      setIsLoading(true);
      const res = await authService.resendOtp({ email });
      setResendSuccess(res.message || 'New OTP sent successfully');
      setResendCooldown(60);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <OnboardingLayout
      currentStep="otp"
      accountLabel="Account verification"
      showProgress={false}
      title="Verify your email address"
      subtitle={`If ${maskEmail(email)} can be registered, a 6-digit verification code is available by email. Enter it below to continue.`}
      showBack
      onBack={() => navigate(ROUTES.SIGNUP)}
    >
      <form onSubmit={handleVerifyOtp} className="space-y-6">
        <p className="text-sm text-slate-600">Already have an account? <Link to={ROUTES.LOGIN} className="font-bold text-brand-700 hover:underline">Sign in</Link>.</p>
        {storeError && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {storeError}
          </div>
        )}

        {resendSuccess && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{resendSuccess}</span>
          </div>
        )}

        <div className="space-y-2">
          <InputField
            label="6-Digit Verification Code"
            type="text"
            inputMode="numeric"
            maxLength={OTP_DIGIT_COUNT}
            placeholder="123456"
            value={otp}
            onChange={handleOtpChange}
            error={errors.otp}
            leftIcon={<KeyRound className="w-4 h-4" />}
            autoFocus
            className="tracking-[0.4em] text-lg font-bold text-center"
          />
        </div>

        <div className="pt-2">
          <Button
            type="submit"
            size="lg"
            fullWidth
            isLoading={isLoading}
            disabled={otp.length !== OTP_DIGIT_COUNT}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Verify &amp; Continue
          </Button>
        </div>

        {/* Resend OTP button */}
        <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
          <span>Didn't receive the email?</span>
          <button
            type="button"
            onClick={handleResendOtp}
            disabled={resendCooldown > 0 || isLoading}
            className="font-bold text-brand-600 hover:text-brand-700 disabled:text-slate-400 disabled:cursor-not-allowed flex items-center gap-1.5 transition-colors"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>
              {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend Code'}
            </span>
          </button>
        </div>
      </form>
    </OnboardingLayout>
  );
};

export default OtpPage;
