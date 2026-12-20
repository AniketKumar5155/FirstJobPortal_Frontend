import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, ArrowRight } from 'lucide-react';
import { OnboardingLayout } from '../../components/layout/OnboardingLayout';
import { InputField } from '../../components/common/InputField';
import { Button } from '../../components/common/Button';
import { ROUTES } from '../../routes/routes.config';
import { useStore } from '../../store/useStore';
import { profileSchema } from '../../schema/onboarding.schema';
import { onboardingService } from '../../services/onboarding.service';
import { extractZodErrors, getErrorMessage } from '../../utils/utils.validation';

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { fullName, setProfile, isLoading, setIsLoading, error: storeError, setError } = useStore();

  const [nameInput, setNameInput] = useState(fullName || '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setError(null);

    const validation = profileSchema.safeParse({ fullName: nameInput });
    if (!validation.success) {
      setErrors(extractZodErrors(validation.error));
      return;
    }

    try {
      setIsLoading(true);
      await onboardingService.saveProfile({ fullName: nameInput.trim() });
      setProfile(nameInput.trim());
      // Navigate to Step 4: Education
      navigate(ROUTES.ONBOARDING_EDUCATION);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <OnboardingLayout
      currentStep="profile"
      title="What should employers call you?"
      subtitle="Please provide your real legal full name as it appears on your identity documents or degree."
      showBack
      onBack={() => navigate(ROUTES.OTP)}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {storeError && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {storeError}
          </div>
        )}

        <InputField
          label="Full Name"
          type="text"
          required
          placeholder="e.g. John Doe / Priya Sharma"
          value={nameInput}
          onChange={(e) => {
            setNameInput(e.target.value);
            if (errors.fullName) setErrors({});
            setError(null);
          }}
          error={errors.fullName}
          helperText="Include first name and last name"
          leftIcon={<User className="w-4 h-4" />}
          autoFocus
          autoComplete="name"
        />

        <div className="pt-2">
          <Button
            type="submit"
            size="lg"
            fullWidth
            isLoading={isLoading}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Save &amp; Continue
          </Button>
        </div>
      </form>
    </OnboardingLayout>
  );
};

export default ProfilePage;
