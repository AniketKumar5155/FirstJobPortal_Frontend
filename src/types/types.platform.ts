import type {
  ApplicationStatus,
  CompanyStatus,
  EmploymentType,
  JobStatus,
  UserRole,
  WorkMode,
} from './constant.types';

export interface JobRecord {
  id: number;
  companyId: number;
  companyName: string;
  companyStatus: CompanyStatus;
  title: string;
  description: string;
  location: string;
  employmentType: EmploymentType;
  workMode: WorkMode;
  experienceMin: number;
  experienceMax: number | null;
  salaryMin: number | null;
  salaryMax: number | null;
  status: JobStatus;
  reviewNote: string | null;
  createdAt: string;
  publishedAt: string | null;
  applicationCount?: number;
  newApplicationCount?: number;
}

export interface JobFilters {
  search?: string;
  location?: string;
  employmentType?: EmploymentType;
  workMode?: WorkMode;
  page?: number;
}

export interface Pagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  items: T[];
  pagination: Pagination;
}

export interface JobInput {
  title: string;
  description: string;
  location: string;
  employmentType: EmploymentType;
  workMode: WorkMode;
  experienceMin: number;
  experienceMax: number | null;
  salaryMin: number | null;
  salaryMax: number | null;
  status: 'draft' | 'pending';
}

export interface ApplicationRecord {
  id: number;
  jobId: number;
  jobTitle: string;
  companyName: string;
  seekerId?: number;
  seekerName?: string | null;
  seekerEmail?: string;
  seekerQualification?: string | null;
  seekerInstitution?: string | null;
  hasResume?: boolean;
  status: ApplicationStatus;
  coverLetter: string | null;
  employerNote: string | null;
  appliedAt: string;
  updatedAt: string;
}

export interface SeekerDashboard {
  profileCompletion: number;
  profileComplete: boolean;
  nextStep: string;
  resumeUploaded: boolean;
  resumeDiscoverable: boolean;
  metrics: {
    applications: number;
    inReview: number;
    interviews: number;
    offers: number;
  };
  recentApplications: ApplicationRecord[];
  recommendedJobs: JobRecord[];
}

export interface CandidateSearchRecord {
  seekerId: number;
  fullName: string;
  highestQualification: string;
  institutionName: string;
  academicScore: number | null;
  scoreType: string | null;
  hasWorkExperience: boolean;
  experienceCompany: string | null;
  experienceTitle: string | null;
}

export interface CandidateProfileRecord extends CandidateSearchRecord {
  responsibilities: string | null;
}

export interface EmployerCompany {
  id: number;
  name: string;
  status: CompanyStatus;
  reviewNote: string | null;
  website: string | null;
  industry: string | null;
  description: string | null;
  location: string | null;
}

export interface CompanyProfileInput {
  name: string;
  website: string;
  industry: string;
  description: string;
  location: string;
}

export interface EmployerDashboard {
  company: EmployerCompany;
  metrics: {
    jobs: number;
    publishedJobs: number;
    awaitingReview: number;
    applications: number;
    newApplications: number;
  };
  jobs: JobRecord[];
  recentApplications: ApplicationRecord[];
}

export interface EmployerJobsResponse {
  companyStatus: CompanyStatus;
  jobs: JobRecord[];
}

export interface CompanyRecord {
  id: number;
  name: string;
  website: string | null;
  industry: string | null;
  description: string | null;
  location: string | null;
  status: CompanyStatus;
  isActive: boolean;
  deletedAt: string | null;
  reviewNote: string | null;
  createdAt: string;
  updatedAt: string;
  ownerName: string | null;
  ownerEmail: string | null;
}

export interface AdminUserRecord {
  id: number;
  fullName: string | null;
  email: string;
  role: UserRole;
  isVerified: boolean;
  isActive: boolean;
  deletedAt: string | null;
  companyName: string | null;
  createdAt: string;
}

export interface AdminUserDetails extends AdminUserRecord {
  phone: string | null;
  updatedAt: string;
  lastActiveAt: string | null;
  seekerProfile: null | {
    highestQualification: string | null;
    institutionName: string | null;
    academicScore: number | null;
    scoreType: string | null;
    hasWorkExperience: boolean | null;
    resumeAvailable: boolean;
    resumeDiscoverable: boolean;
    resumeConsentAt: string | null;
    createdAt: string;
    updatedAt: string;
  };
  workExperience: null | {
    companyName: string;
    jobTitle: string;
    stipend: number | null;
    responsibilities: string;
    createdAt: string;
    updatedAt: string;
  };
  companyMemberships: Array<{
    companyId: number;
    companyName: string;
    membershipRole: string;
    companyStatus: CompanyStatus;
    companyActive: boolean;
    companyDeletedAt: string | null;
  }>;
  applications: Array<{
    id: number;
    jobTitle: string;
    companyName: string;
    status: ApplicationStatus;
    coverLetter: string | null;
    appliedAt: string;
    updatedAt: string;
  }>;
}

export interface AdminCompanyDetails {
  company: CompanyRecord;
  members: Array<{
    userId: number;
    fullName: string | null;
    email: string;
    role: UserRole;
    membershipRole: string;
    isActive: boolean;
    joinedAt: string;
  }>;
  jobs: JobRecord[];
  premium: null | { status: string; currentPeriodEnd: string | null };
}

export interface AuditRecord {
  id: number;
  actorName: string | null;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId: number | null;
  details: string | null;
  createdAt: string;
}

export interface AdminDashboard {
  role: 'admin' | 'superadmin';
  metrics: {
    seekers: number;
    employers: number;
    admins: number;
    activeJobs: number;
    pendingJobs: number;
    pendingCompanies: number;
    applications: number;
    newAccountsLast7Days: number;
  };
  recentActivity: AuditRecord[];
}

export interface AdminUsersResponse {
  items: AdminUserRecord[];
  total: number;
  page: number;
  pageSize: number;
}

export interface AdminJobsResponse {
  items: JobRecord[];
  total: number;
  page: number;
  pageSize: number;
}

export interface MarketplaceOverview {
  metrics: {
    jobs: number;
    companies: number;
    seekers: number;
    applications: number;
  };
  jobs: JobRecord[];
  companies: Array<{
    id: number;
    name: string;
    industry: string | null;
    location: string | null;
    openings: number;
  }>;
}
