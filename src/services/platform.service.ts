import { apiClient } from './api.client';
import type { ApiMessageResponse } from '../types/types.common';
import type {
  AdminDashboard,
  AdminCompanyDetails,
  AdminJobsResponse,
  AdminUserDetails,
  AdminUsersResponse,
  ApplicationRecord,
  AuditRecord,
  CandidateSearchRecord,
  CandidateProfileRecord,
  CompanyRecord,
  EmployerDashboard,
  EmployerJobsResponse,
  CompanyProfileInput,
  JobFilters,
  JobInput,
  JobRecord,
  MarketplaceOverview,
  Paginated,
  SeekerDashboard,
} from '../types/types.platform';
import type { CompanyStatus, JobStatus, ApplicationStatus, EmploymentType, WorkMode, UserRole } from '../types/constant.types';

const queryString = (params: object): string => {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if ((typeof value === 'string' || typeof value === 'number') && String(value).length > 0) {
      search.set(key, String(value));
    }
  }
  const query = search.toString();
  return query ? `?${query}` : '';
};

const downloadFile = async (endpoint: string, filename: string): Promise<void> => {
  const blob = await apiClient.getBlob(endpoint);
  const fileUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = fileUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(fileUrl), 1000);
};

export const jobsService = {
  marketplace(): Promise<MarketplaceOverview> {
    return apiClient.get('/jobs/overview', false);
  },
  list(filters: JobFilters = {}): Promise<Paginated<JobRecord>> {
    return apiClient.get(`/jobs${queryString(filters)}`, false);
  },
  get(jobId: number): Promise<JobRecord> {
    return apiClient.get(`/jobs/${jobId}`, false);
  },
};

export const seekerService = {
  dashboard(): Promise<SeekerDashboard> {
    return apiClient.get('/seeker/dashboard');
  },
  applications(): Promise<ApplicationRecord[]> {
    return apiClient.get('/seeker/applications');
  },
  apply(jobId: number, coverLetter?: string): Promise<ApiMessageResponse> {
    return apiClient.post(`/seeker/jobs/${jobId}/applications`, { coverLetter });
  },
  withdraw(applicationId: number): Promise<ApiMessageResponse> {
    return apiClient.post(`/seeker/applications/${applicationId}/withdraw`);
  },
  setResumeDiscoverability(discoverable: boolean): Promise<ApiMessageResponse> {
    return apiClient.patch('/seeker/resume-discovery', { discoverable });
  },
};

export const employerService = {
  premiumStatus(): Promise<{ active: boolean; status: string; currentPeriodEnd: string | null }> {
    return apiClient.get('/employer/premium');
  },
  premiumPlans(): Promise<Array<{ id: 'monthly' | 'yearly'; title: string; cadence: string; priceLabel: string; available: boolean }>> {
    return apiClient.get('/employer/premium/plans');
  },
  async startPremiumCheckout(plan: 'monthly' | 'yearly'): Promise<void> {
    const result = await apiClient.post<{ checkoutUrl: string }>('/employer/premium/checkout', { plan });
    window.location.assign(result.checkoutUrl);
  },
  confirmPremiumCheckout(sessionId: string): Promise<{ active: boolean; status: string; currentPeriodEnd: string | null }> {
    return apiClient.get(`/employer/premium/confirm${queryString({ session_id: sessionId })}`);
  },
  dashboard(): Promise<EmployerDashboard> {
    return apiClient.get('/employer/dashboard');
  },
  jobs(): Promise<EmployerJobsResponse> {
    return apiClient.get('/employer/jobs');
  },
  createJob(input: JobInput): Promise<ApiMessageResponse> {
    return apiClient.post('/employer/jobs', input);
  },
  updateJob(jobId: number, input: JobInput): Promise<ApiMessageResponse> {
    return apiClient.put(`/employer/jobs/${jobId}`, input);
  },
  saveCompanyProfile(input: CompanyProfileInput): Promise<ApiMessageResponse> {
    return apiClient.put('/employer/company', input);
  },
  downloadApplicantResume(applicationId: number): Promise<void> {
    return downloadFile(`/employer/applications/${applicationId}/resume`, `applicant-${applicationId}-resume.pdf`);
  },
  candidates(search = '', page = 1): Promise<Paginated<CandidateSearchRecord>> {
    return apiClient.get(`/employer/candidates${queryString({ search, page })}`);
  },
  candidateProfile(seekerId: number): Promise<CandidateProfileRecord> {
    return apiClient.get(`/employer/candidates/${seekerId}`);
  },
  downloadCandidateResume(seekerId: number): Promise<void> {
    return downloadFile(`/employer/candidates/${seekerId}/resume`, `candidate-${seekerId}-resume.pdf`);
  },
  closeJob(jobId: number): Promise<ApiMessageResponse> {
    return apiClient.post(`/employer/jobs/${jobId}/close`);
  },
  applications(status?: ApplicationStatus): Promise<ApplicationRecord[]> {
    return apiClient.get(`/employer/applications${queryString({ status })}`);
  },
  updateApplication(
    applicationId: number,
    status: 'shortlisted' | 'interview' | 'rejected' | 'hired',
    employerNote?: string,
  ): Promise<ApiMessageResponse> {
    return apiClient.patch(`/employer/applications/${applicationId}`, { status, employerNote });
  },
};

export const adminService = {
  dashboard(): Promise<AdminDashboard> {
    return apiClient.get('/admin/dashboard');
  },
    users(params: { role?: UserRole; search?: string; status?: 'active' | 'inactive' | 'deleted'; page?: number } = {}): Promise<AdminUsersResponse> {
    return apiClient.get(`/admin/users${queryString(params)}`);
  },
  setUserActive(userId: number, isActive: boolean): Promise<ApiMessageResponse> {
    return apiClient.patch(`/admin/users/${userId}/status`, { isActive });
  },
    userDetails(userId: number): Promise<AdminUserDetails> {
      return apiClient.get(`/admin/users/${userId}`);
    },
    downloadUserResume(userId: number): Promise<void> {
      return downloadFile(`/admin/users/${userId}/resume`, `candidate-${userId}-resume.pdf`);
    },
    manageUser(userId: number, action: 'activate' | 'deactivate' | 'soft-delete' | 'restore'): Promise<ApiMessageResponse> {
      return apiClient.patch(`/admin/users/${userId}/lifecycle`, { action });
    },
    companies(params: { status?: CompanyStatus; lifecycle?: 'active' | 'inactive' | 'deleted'; search?: string } = {}): Promise<CompanyRecord[]> {
    return apiClient.get(`/admin/companies${queryString(params)}`);
  },
    companyDetails(companyId: number): Promise<AdminCompanyDetails> {
      return apiClient.get(`/admin/companies/${companyId}`);
    },
    manageCompany(companyId: number, action: 'activate' | 'deactivate' | 'soft-delete' | 'restore'): Promise<ApiMessageResponse> {
      return apiClient.patch(`/admin/companies/${companyId}/lifecycle`, { action });
    },
  reviewCompany(companyId: number, status: 'approved' | 'rejected', reviewNote?: string): Promise<ApiMessageResponse> {
    return apiClient.patch(`/admin/companies/${companyId}/review`, { status, reviewNote });
  },
  jobs(params: { status?: JobStatus; search?: string; page?: number } = {}): Promise<AdminJobsResponse> {
    return apiClient.get(`/admin/jobs${queryString(params)}`);
  },
  reviewJob(jobId: number, status: 'approved' | 'rejected', reviewNote?: string): Promise<ApiMessageResponse> {
    return apiClient.patch(`/admin/jobs/${jobId}/review`, { status, reviewNote });
  },
  applications(params: { status?: ApplicationStatus; search?: string } = {}): Promise<ApplicationRecord[]> {
    return apiClient.get(`/admin/applications${queryString(params)}`);
  },
  activity(): Promise<AuditRecord[]> {
    return apiClient.get('/admin/activity');
  },
  createAdmin(input: { fullName: string; email: string; password: string }): Promise<ApiMessageResponse> {
    return apiClient.post('/admin/admins', input);
  },
};

export const platformOptions = {
  employmentTypes: ['full-time', 'part-time', 'contract', 'internship'] as readonly EmploymentType[],
  workModes: ['onsite', 'hybrid', 'remote'] as readonly WorkMode[],
  applicationStatuses: ['applied', 'shortlisted', 'interview', 'rejected', 'hired', 'withdrawn'] as readonly ApplicationStatus[],
};
