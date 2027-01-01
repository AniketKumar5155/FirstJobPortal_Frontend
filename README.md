# First Job Portal

React + TypeScript frontend for First Job Portal's job seeker, employer, admin, and superadmin workspaces.

## 🚀 Getting Started

### 1. Install Dependencies (if not already installed)
```bash
npm install
```

### 2. Start the Development Server
```bash
npm run dev
```
The application will launch at `http://localhost:5173`.

### 3. Production Build
```bash
npm run build
npm run preview
```

## Backend and database

Copy `Naukri_Backend/.env.example` to the backend's local `.env` and provide private database, JWT, OTP, and SMTP values. Copy this repo's `.env.example` to `.env` if the API is not served from the same origin. Never add either local `.env` file to a source archive.

Start the API from `Naukri_Backend` with `npm run dev`. Run its ordered, tracked migrations once with `npm run db:migrate` before the first start. The database migration runner records completed files in `schema_migrations`.

For production, set `FRONTEND_ORIGIN` and `CORS_ORIGINS` to exact allowed origins and configure private S3 resume storage as documented in the backend's `PREMIUM_SETUP.md`.

### Roles and setup

- **Seekers** verify email, complete their profile and resume, browse approved jobs, apply, and track application status.
- **Employers** register with a company profile, wait for company review, create jobs, manage applicants, and download applicant resumes.
- **Admins** manage seeker/employer accounts and review companies and jobs. **Superadmins** can also create or deactivate admins.
- Employer registration is public; employer companies and job listings require approval before being shown to seekers.
- Public signup does not permit admin or superadmin roles. The initial superadmin must be provisioned directly in the database with a bcrypt password hash; subsequent admins can be created by a superadmin from the operations console.
- Admins can be provisioned by a superadmin from the admin operations console.

---

## 📁 Modular Project Structure

The codebase follows the strict separation of concerns and naming conventions used across the project:

```
Naukri_Frontend/src/
├── components/
│   ├── common/             # Atomic reusable UI components (Button, InputField, SelectField, RadioCard, FileUpload, Card, Badge)
│   ├── layout/             # Application shells (Navbar, Footer, MainLayout, OnboardingLayout)
│   ├── onboarding/         # Onboarding-specific UI (StepProgress)
│   └── home/               # Homepage sections (HeroSection, StatsBanner, CategorySection, FeaturedJobsSection, EmployerSpotlight, OnboardingBanner)
├── pages/
│   ├── home/               # HomePage
│   ├── auth/               # SignupPage, OtpPage, LoginPage
│   ├── onboarding/         # ProfilePage, EducationPage, ExperienceCheckPage, ExperienceDetailsPage, ResumePage, OnboardingCompletePage
│   └── not-found/          # 404 page
├── routes/
│   ├── routes.config.ts    # Route constants
│   └── app.routes.tsx      # React Router declarations
├── schema/                 # Zod validation schemas matching backend definitions
│   ├── auth.schema.ts      # signupSchema, verifyOtpSchema, resendOtpSchema
│   └── onboarding.schema.ts# profileSchema, educationSchema, experienceSchema, resumeSchema
├── services/               # HTTP client & API services
│   ├── api.client.ts       # Central fetch client with Bearer auth & error handling
│   ├── auth.service.ts     # Seeker signup, email verification, and login
│   └── onboarding.service.ts # Profile, Education, Experience, Resume endpoints
├── store/
│   └── useStore.ts         # Global Zustand store hook (`useStore`) for multi-step candidate state
├── types/                  # Shared literal constants and frontend data contracts
│   ├── constant.types.ts   # Role, score, auth, and upload constants/types
│   ├── types.auth.ts
│   ├── types.onboarding.ts
│   ├── types.common.ts
│   └── types.store.ts
└── utils/                  # Pure utility helpers
    ├── utils.storage.ts    # Safe localStorage helpers
    ├── utils.formatters.ts # Currency, file size, and email masking
    └── utils.validation.ts # Zod and error parsing
```

---

## 🔄 Candidate Signup & Onboarding Flow

1. **Account creation (`/signup`)**
   - Candidate enters `email` and `password`.
   - Submits on Enter or continue button.
   - Triggers `POST /api/auth/signup`.
2. **Email verification (`/signup/otp`)**
   - Prompts for the 6-digit code sent to the email.
   - Includes 60s resend timer.
   - Triggers `POST /api/auth/verify-otp` and stores `accessToken`.
3. **Seeker login (`/login`)**
   - Existing verified seekers sign in using `POST /api/auth/login`.
   - The protected onboarding entry resumes at the next incomplete step from the database.
4. **Candidate Name (`/onboarding/profile`)**
   - Asks for `fullName`.
   - Triggers `PUT /api/onboarding/profile`.
5. **Academic Background (`/onboarding/education`)**
   - Asks for highest qualification, institution/college, score type (Percentage / CGPA / Marks), and academic score.
   - Validates constraints (Percentage ≤ 100, CGPA ≤ 10).
   - Triggers `PUT /api/onboarding/education`.
6. **Work Experience Decision (`/onboarding/experience`)**
   - Asks: *"Do you have prior work experience?"* with Yes / No cards.
   - **If YES:** Routes to `/onboarding/experience/details` to capture company name, role, stipend, and contributions (`PUT /api/onboarding/experience`).
   - **If NO:** Automatically saves `{ hasWorkExperience: false }` and skips straight to Resume.
7. **Resume Upload (`/onboarding/resume`)**
   - Drag & drop or browse resume file (PDF only, ≤ 5 MB).
   - Triggers `POST /api/onboarding/resume`.
8. **Profile Complete (`/onboarding/complete`)**
   - The completion page is only available after the API confirms the resume and all required seeker details are saved.
