import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Briefcase, IndianRupee, ArrowRight } from 'lucide-react';
import { OnboardingLayout } from '../../components/layout/OnboardingLayout';
import { InputField } from '../../components/common/InputField';
import { Button } from '../../components/common/Button';
import { ROUTES } from '../../routes/routes.config';
import { useStore } from '../../store/useStore';
import { experienceDetailsSchema } from '../../schema/onboarding.schema';
import { onboardingService } from '../../services/onboarding.service';
import { extractZodErrors, getErrorMessage } from '../../utils/utils.validation';

export const ExperienceDetailsPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    companyName: initialCompany,
    role: initialRole,
    stipend: initialStipend,
    responsibilities: initialResponsibilities,
    setExperienceDetails,
    isLoading,
    setIsLoading,
    error: storeError,
    setError,
  } = useStore();

  const [formData, setFormData] = useState({
    companyName: initialCompany || '',
    role: initialRole || '',
    stipend: initialStipend !== '' ? String(initialStipend) : '',
    responsibilities: initialResponsibilities || '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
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

    const parsedStipend =
      formData.stipend.trim() !== '' ? Number(formData.stipend) : undefined;

    const validation = experienceDetailsSchema.safeParse({
      companyName: formData.companyName,
      role: formData.role,
      stipend: parsedStipend,
      responsibilities: formData.responsibilities,
    });

    if (!validation.success) {
      setErrors(extractZodErrors(validation.error));
      return;
    }

    try {
      setIsLoading(true);
      await onboardingService.saveExperience({
        hasWorkExperience: true,
        companyName: formData.companyName.trim(),
        role: formData.role.trim(),
        stipend: parsedStipend,
        responsibilities: formData.responsibilities.trim(),
      });

      setExperienceDetails({
        companyName: formData.companyName.trim(),
        role: formData.role.trim(),
        stipend: parsedStipend ?? '',
        responsibilities: formData.responsibilities.trim(),
      });

      // Proceed to Step 6: Resume Upload
      navigate(ROUTES.ONBOARDING_RESUME);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <OnboardingLayout
      currentStep="experience-details"
      title="Tell us about your work experience"
      subtitle="Share details about your most recent company, role, stipend or salary, and key contributions."
      showBack
      onBack={() => navigate(ROUTES.ONBOARDING_EXPERIENCE_CHECK)}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {storeError && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {storeError}
          </div>
        )}

        <InputField
          label="Company Name"
          name="companyName"
          required
          placeholder="e.g. Acme Technologies / Startup Labs"
          value={formData.companyName}
          onChange={handleChange}
          error={errors.companyName}
          leftIcon={<Building2 className="w-4 h-4" />}
          autoFocus
        />

        <InputField
          label="Your Role / Job Title"
          name="role"
          required
          placeholder="e.g. Frontend Developer Intern / Associate Software Engineer"
          value={formData.role}
          onChange={handleChange}
          error={errors.role}
          leftIcon={<Briefcase className="w-4 h-4" />}
        />

        <InputField
          label="Monthly Stipend or Annual Salary (INR)"
          name="stipend"
          type="number"
          min={0}
          placeholder="e.g. 25000 (Optional)"
          value={formData.stipend}
          onChange={handleChange}
          error={errors.stipend}
          helperText="Optional: Leave blank if confidential"
          leftIcon={<IndianRupee className="w-4 h-4" />}
        />

        {/* Responsibilities Textarea */}
        <div className="w-full text-left space-y-1.5">
          <label className="block text-sm font-semibold text-slate-700">
            What did you do there? (Key Responsibilities &amp; Impact){' '}
            <span className="text-rose-500">*</span>
          </label>
          <div className="relative rounded-xl shadow-sm">
            <textarea
              name="responsibilities"
              rows={4}
              required
              placeholder="Describe the projects you worked on, technologies used, and key accomplishments (e.g. Built responsive UI features in React, integrated backend APIs, improved load time by 30%)..."
              value={formData.responsibilities}
              onChange={handleChange}
              className={`block w-full rounded-xl border bg-white p-3.5 text-slate-900 placeholder:text-slate-400 text-sm transition-all focus:outline-none focus:ring-2 focus:border-transparent ${
                errors.responsibilities
                  ? 'border-rose-300 focus:ring-rose-400 focus:border-rose-500 bg-rose-50/20'
                  : 'border-slate-200 focus:ring-brand-500 hover:border-slate-300'
              }`}
            />
          </div>
          {errors.responsibilities ? (
            <p className="text-xs font-medium text-rose-600 mt-1">
              {errors.responsibilities}
            </p>
          ) : (
            <p className="text-xs text-slate-400">
              {formData.responsibilities.length}/5000 characters
            </p>
          )}
        </div>

        <div className="pt-2">
          <Button
            type="submit"
            size="lg"
            fullWidth
            isLoading={isLoading}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Save &amp; Continue to Resume
          </Button>
        </div>
      </form>
    </OnboardingLayout>
  );
};

export default ExperienceDetailsPage;
