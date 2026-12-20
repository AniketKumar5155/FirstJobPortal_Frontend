# First Job

React + TypeScript frontend for First Job's job seeker, employer, admin, and superadmin workspaces.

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

Start the API from `Naukri_Backend` with `npm run dev`. Configure the backend environment with the MySQL connection (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME=first_job`), `JWT_SECRET`, `OTP_SECRET`, and SMTP settings (`SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`). Use unique, private secrets in the local environment; do not commit them.

Run these backend SQL migrations in order against MySQL:

1. `src/database_log/users.sql`
2. `src/database_log/onboarding.sql`
3. `src/database_log/platform.sql`
4. `src/database_log/auth_sessions.sql`

They create authentication, seeker profile, company, job, application, audit-log, and refresh-session tables. Access and refresh tokens are stored in HttpOnly cookies; refresh tokens are rotated and their hashes are persisted in the database. Set `FRONTEND_ORIGIN` to the exact frontend origin when using a separate frontend/API origin.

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
