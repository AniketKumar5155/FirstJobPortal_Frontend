import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileCheck, ShieldCheck, Sparkles } from 'lucide-react';
import { OnboardingLayout } from '../../components/layout/OnboardingLayout';
import { FileUpload } from '../../components/common/FileUpload';
import { Button } from '../../components/common/Button';
import { ROUTES } from '../../routes/routes.config';
import { useStore } from '../../store/useStore';
import { onboardingService } from '../../services/onboarding.service';
import { getErrorMessage } from '../../utils/utils.validation';
import { RESUME_MAX_SIZE_BYTES } from '../../types/constant.types';

export const ResumePage: React.FC = () => {
  const navigate = useNavigate();
  const {
    resumeFile: initialFile,
    hasWorkExperience,
    setResume,
    isLoading,
    setIsLoading,
    error: storeError,
    setError,
  } = useStore();

  const [selectedFile, setSelectedFile] = useState<File | null>(initialFile);
  const [fileError, setFileError] = useState<string | null>(null);

  const handleFileSelect = (file: File | null) => {
    setSelectedFile(file);
    setFileError(null);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFileError(null);
    setError(null);

    if (!selectedFile) {
      setFileError('Please select or drag your resume PDF file to proceed.');
      return;
    }

    try {
      setIsLoading(true);
      await onboardingService.uploadResume(selectedFile);
      setResume(selectedFile, selectedFile.name, true);
      // Navigate to summary / completion page
      navigate(ROUTES.ONBOARDING_COMPLETE);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  // Back button should navigate to experience details if user chose yes, or check page if no
  const handleBack = () => {
    if (hasWorkExperience) {
      navigate(ROUTES.ONBOARDING_EXPERIENCE_DETAILS);
    } else {
      navigate(ROUTES.ONBOARDING_EXPERIENCE_CHECK);
    }
  };

  return (
    <OnboardingLayout
      currentStep="resume"
      title="Upload your resume"
      subtitle="Recruiters prioritize candidates with an updated resume. Upload your latest CV in PDF format."
      showBack
      onBack={handleBack}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {storeError && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {storeError}
          </div>
        )}

        <div className="p-4 rounded-2xl bg-brand-50/60 border border-brand-100 flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-brand-600 shrink-0 mt-0.5" />
          <div className="text-xs text-brand-900 leading-relaxed">
            <span className="font-bold">Make a strong first impression.</span> Add your latest resume so you can keep your profile ready as you explore opportunities.
          </div>
        </div>

        {/* Upload Component */}
        <FileUpload
          selectedFile={selectedFile}
          onFileSelect={handleFileSelect}
          error={fileError || undefined}
          accept="application/pdf,.pdf"
          maxSizeMB={RESUME_MAX_SIZE_BYTES / (1024 * 1024)}
        />

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Your resume is stored with your seeker profile and is not shown publicly.</span>
        </div>

        <div className="pt-2">
          <Button
            type="submit"
            size="lg"
            fullWidth
            isLoading={isLoading}
            disabled={!selectedFile}
            rightIcon={<FileCheck className="w-4 h-4" />}
          >
            Submit &amp; Complete Onboarding
          </Button>
        </div>
      </form>
    </OnboardingLayout>
  );
};

export default ResumePage;
