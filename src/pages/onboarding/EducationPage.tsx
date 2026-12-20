import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, School, Percent, Award, ArrowRight } from 'lucide-react';
import { OnboardingLayout } from '../../components/layout/OnboardingLayout';
import { InputField } from '../../components/common/InputField';
import { SelectField } from '../../components/common/SelectField';
import { Button } from '../../components/common/Button';
import { ROUTES } from '../../routes/routes.config';
import { useStore } from '../../store/useStore';
import { educationSchema } from '../../schema/onboarding.schema';
import { onboardingService } from '../../services/onboarding.service';
import type { ScoreType } from '../../types/constant.types';
import { SCORE_TYPES } from '../../types/constant.types';
import { extractZodErrors, getErrorMessage } from '../../utils/utils.validation';

export const EducationPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    highestQualification,
    institutionName,
    academicScore,
    scoreType: storeScoreType,
    setEducation,
    isLoading,
    setIsLoading,
    error: storeError,
    setError,
  } = useStore();

  const [qualification, setQualification] = useState(highestQualification || '');
  const [institution, setInstitution] = useState(institutionName || '');
  const [scoreType, setScoreType] = useState<ScoreType>(storeScoreType || 'percentage');
  const [score, setScore] = useState<string>(academicScore !== '' ? String(academicScore) : '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const scoreTypeLabels: Record<ScoreType, string> = {
    percentage: 'Percentage (%)',
    cgpa: 'CGPA (out of 10)',
    marks: 'Total Marks',
  };
  const qualificationOptions = [
    { value: '', label: 'Select highest qualification', disabled: true },
    { value: 'Bachelor of Technology (B.Tech / B.E.)', label: 'Bachelor of Technology (B.Tech / B.E.)' },
    { value: 'Bachelor of Science (B.Sc)', label: 'Bachelor of Science (B.Sc)' },
    { value: 'Bachelor of Computer Applications (BCA)', label: 'Bachelor of Computer Applications (BCA)' },
    { value: 'Bachelor of Commerce (B.Com)', label: 'Bachelor of Commerce (B.Com)' },
    { value: 'Bachelor of Business Administration (BBA)', label: 'Bachelor of Business Administration (BBA)' },
    { value: 'Master of Technology (M.Tech)', label: 'Master of Technology (M.Tech)' },
    { value: 'Master of Science (M.Sc)', label: 'Master of Science (M.Sc)' },
    { value: 'Master of Business Administration (MBA)', label: 'Master of Business Administration (MBA)' },
    { value: 'Higher Secondary (12th Grade)', label: 'Higher Secondary (12th Grade)' },
    { value: 'Secondary School (10th Grade)', label: 'Secondary School (10th Grade)' },
    { value: 'Diploma / Vocational Degree', label: 'Diploma / Vocational Degree' },
    { value: 'Other Degree', label: 'Other Degree' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setError(null);

    const numericScore = parseFloat(score);

    const validation = educationSchema.safeParse({
      highestQualification: qualification,
      institutionName: institution,
      scoreType,
      academicScore: isNaN(numericScore) ? undefined : numericScore,
    });

    if (!validation.success) {
      setErrors(extractZodErrors(validation.error));
      return;
    }

    try {
      setIsLoading(true);
      await onboardingService.saveEducation(validation.data);
      setEducation(validation.data);

      // Proceed to Step 5: Work Experience Check
      navigate(ROUTES.ONBOARDING_EXPERIENCE_CHECK);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <OnboardingLayout
      currentStep="education"
      title="Academic background & qualifications"
      subtitle="Tell us about your highest educational qualification and your academic performance."
      showBack
      onBack={() => navigate(ROUTES.ONBOARDING_PROFILE)}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {storeError && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {storeError}
          </div>
        )}

        <SelectField
          label="Highest Qualification"
          required
          options={qualificationOptions}
          value={qualification}
          onChange={(e) => {
            setQualification(e.target.value);
            if (errors.highestQualification) setErrors((prev) => ({ ...prev, highestQualification: '' }));
          }}
          error={errors.highestQualification}
          leftIcon={<GraduationCap className="w-4 h-4" />}
        />

        <InputField
          label="College / School / Institution Name"
          type="text"
          required
          placeholder="e.g. Indian Institute of Technology / Delhi University / St. Xavier's"
          value={institution}
          onChange={(e) => {
            setInstitution(e.target.value);
            if (errors.institutionName) setErrors((prev) => ({ ...prev, institutionName: '' }));
          }}
          error={errors.institutionName}
          leftIcon={<School className="w-4 h-4" />}
        />

        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-700">
            Grading System / Score Type <span className="text-rose-500">*</span>
          </label>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">
            {SCORE_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => {
                  setScoreType(type);
                  if (errors.scoreType) setErrors((prev) => ({ ...prev, scoreType: '' }));
                }}
                className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all ${
                  scoreType === type
                    ? 'border-brand-600 bg-brand-50 text-brand-700 ring-2 ring-brand-100 shadow-sm'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                {scoreTypeLabels[type]}
              </button>
            ))}
          </div>
        </div>

        <InputField
          label={`Academic Score (${scoreType.toUpperCase()})`}
          type="number"
          step="any"
          required
          placeholder={
            scoreType === 'percentage'
              ? 'e.g. 85.5'
              : scoreType === 'cgpa'
              ? 'e.g. 8.4'
              : 'e.g. 840'
          }
          value={score}
          onChange={(e) => {
            setScore(e.target.value);
            if (errors.academicScore) setErrors((prev) => ({ ...prev, academicScore: '' }));
          }}
          error={errors.academicScore}
          helperText={
            scoreType === 'percentage'
              ? 'Enter percentage between 0 and 100'
              : scoreType === 'cgpa'
              ? 'Enter CGPA between 0 and 10.0'
              : 'Enter total academic marks secured'
          }
          leftIcon={scoreType === 'percentage' ? <Percent className="w-4 h-4" /> : <Award className="w-4 h-4" />}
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

export default EducationPage;
