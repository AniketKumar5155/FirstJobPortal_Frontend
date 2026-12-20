import { apiClient } from './api.client';
import type { ApiMessageResponse } from '../types/types.common';
import type {
  AdminDashboard,
  AdminJobsResponse,
  AdminUsersResponse,
  ApplicationRecord,
  AuditRecord,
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
};

export const employerService = {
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
  async downloadApplicantResume(applicationId: number): Promise<void> {
    const blob = await apiClient.getBlob(`/employer/applications/${applicationId}/resume`);
    const fileUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = fileUrl;
    link.download = `applicant-${applicationId}-resume.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(fileUrl), 1000);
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
  users(params: { role?: UserRole; search?: string; status?: 'active' | 'inactive'; page?: number } = {}): Promise<AdminUsersResponse> {
    return apiClient.get(`/admin/users${queryString(params)}`);
  },
  setUserActive(userId: number, isActive: boolean): Promise<ApiMessageResponse> {
    return apiClient.patch(`/admin/users/${userId}/status`, { isActive });
  },
  companies(params: { status?: CompanyStatus; search?: string } = {}): Promise<CompanyRecord[]> {
    return apiClient.get(`/admin/companies${queryString(params)}`);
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
