import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, GraduationCap, ArrowRight } from 'lucide-react';
import { OnboardingLayout } from '../../components/layout/OnboardingLayout';
import { RadioCard } from '../../components/common/RadioCard';
import { Button } from '../../components/common/Button';
import { ROUTES } from '../../routes/routes.config';
import { useStore } from '../../store/useStore';
import { onboardingService } from '../../services/onboarding.service';
import { getErrorMessage } from '../../utils/utils.validation';

export const ExperienceCheckPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    hasWorkExperience,
    setHasWorkExperience,
    isLoading,
    setIsLoading,
    error: storeError,
    setError,
  } = useStore();

  const [selectedChoice, setSelectedChoice] = useState<'yes' | 'no' | null>(
    hasWorkExperience === true ? 'yes' : hasWorkExperience === false ? 'no' : null
  );

  const handleContinue = async () => {
    if (!selectedChoice) return;
    setError(null);

    if (selectedChoice === 'yes') {
      setHasWorkExperience(true);
      // Go to details page as requested:
      // "IF they click on YES then go tp page and ask company name their role stipend what they did etc"
      navigate(ROUTES.ONBOARDING_EXPERIENCE_DETAILS);
    } else {
      // User has no experience (fresher)
      try {
        setIsLoading(true);
        await onboardingService.saveExperience({ hasWorkExperience: false });
        setHasWorkExperience(false);
        // Skip details and go directly to Resume upload step
        navigate(ROUTES.ONBOARDING_RESUME);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <OnboardingLayout
      currentStep="experience-check"
      title="Do you have any prior work experience?"
      subtitle="This includes full-time roles, internships, apprenticeships, or freelance projects."
      showBack
      onBack={() => navigate(ROUTES.ONBOARDING_EDUCATION)}
    >
      <div className="space-y-6">
        {storeError && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {storeError}
          </div>
        )}

        <div className="space-y-4">
          <RadioCard
            id="exp-yes"
            name="work-experience"
            value="yes"
            checked={selectedChoice === 'yes'}
            onChange={() => setSelectedChoice('yes')}
            title="Yes, I have work experience"
            description="I have worked in an internship, full-time position, or contractual freelance role."
            badge="Experienced"
            icon={<Briefcase className="w-5 h-5" />}
          />

          <RadioCard
            id="exp-no"
            name="work-experience"
            value="no"
            checked={selectedChoice === 'no'}
            onChange={() => setSelectedChoice('no')}
            title="No, I am a fresher / student"
            description="I am currently studying or looking for my very first internship or entry-level job."
            badge="Fresher"
            icon={<GraduationCap className="w-5 h-5" />}
          />
        </div>

        <div className="pt-2">
          <Button
            type="button"
            size="lg"
            fullWidth
            isLoading={isLoading}
            disabled={!selectedChoice}
            onClick={handleContinue}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            {selectedChoice === 'yes' ? 'Proceed to Experience Details' : 'Continue to Resume Upload'}
          </Button>
        </div>
      </div>
    </OnboardingLayout>
  );
};

export default ExperienceCheckPage;
