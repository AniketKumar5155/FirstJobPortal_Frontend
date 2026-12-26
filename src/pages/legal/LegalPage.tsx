import React from 'react';
import { MainLayout } from '../../components/layout/MainLayout';

type LegalSection = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
};

type LegalDocument = {
  title: string;
  introduction: string;
  sections: LegalSection[];
};

const documents: Record<'terms' | 'refund' | 'privacy', LegalDocument> = {
  terms: {
    title: 'Terms of Use',
    introduction: 'These terms describe the general rules for using First Job Portal as a job seeker or employer.',
    sections: [
      {
        heading: 'Using the platform',
        paragraphs: [
          'By creating an account or using First Job Portal, you agree to use the service lawfully and provide information that is accurate and current. Keep your sign-in credentials secure and notify the platform operator if you believe your account has been accessed without permission.',
          'You are responsible for the information, jobs, applications, and other content you submit through your account.',
        ],
      },
      {
        heading: 'Job seekers and resumes',
        paragraphs: [
          'A resume submitted with a job application is made available to the employer handling that application. A job seeker may separately opt in to resume discovery, which makes their profile and resume visible to approved employer accounts. Job seekers can turn discovery off from their dashboard; employers who already received a resume may retain copies.',
          'Do not upload information you are not authorized to share. You may update or remove profile information through the available account features.',
        ],
      },
      {
        heading: 'Employers and job listings',
        paragraphs: [
          'Employers must be authorized to represent their organization, provide truthful company and job information, and use applicant information only for legitimate hiring purposes. Company and job listings may be reviewed before publication.',
          'Employers must not use the platform to discriminate unlawfully, mislead applicants, or collect applicant information for purposes unrelated to recruitment.',
        ],
      },
      {
        heading: 'Acceptable use and account actions',
        paragraphs: [
          'Do not misuse the service, attempt to access another person’s account or data, interfere with platform security, or submit unlawful, fraudulent, or abusive content. The platform operator may restrict or suspend accounts or content when reasonably necessary to protect users or the service.',
        ],
      },
      {
        heading: 'Availability and hiring outcomes',
        paragraphs: [
          'The platform may change or discontinue features and does not guarantee that a job listing will remain available, that an application will receive a response, or that a user will obtain employment.',
        ],
      },
      {
        heading: 'Changes and legal review',
        paragraphs: [
          'These terms are a general informational draft and are not legal advice. They should be reviewed and completed by the platform operator and qualified legal counsel before being treated as final or relied upon as a legal agreement. The operator may update the terms and will publish the current version on this page.',
        ],
      },
    ],
  },
  refund: {
    title: 'Refund Policy',
    introduction: 'This general draft explains how payment questions should be handled when paid services are offered.',
    sections: [
      {
        heading: 'Paid services',
        paragraphs: [
          'First Job Portal does not currently accept payment for employer subscriptions. Do not send payment details outside an official checkout flow. Before any paid plan is launched, the platform operator should publish the applicable price, billing period, renewal and cancellation terms, and refund eligibility at checkout.',
        ],
      },
      {
        heading: 'Payment issues',
        paragraphs: [
          'If paid services become available, contact the platform operator through its published official support channel as soon as possible about a duplicate charge, an unsuccessful payment that was debited, or a transaction you did not authorize. Include the transaction reference and account email, but never send a password, card number, CVV, or one-time password.',
        ],
      },
      {
        heading: 'Refund decisions and statutory rights',
        paragraphs: [
          'Any refund request will be reviewed against the terms shown when the purchase was made and applicable consumer-protection law. Nothing in this draft limits rights that cannot legally be waived. The final policy, including any request window and refund method, must be completed by the platform operator and reviewed by qualified legal counsel before paid services launch.',
        ],
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    introduction: 'This general draft describes how information may be handled when you use First Job Portal.',
    sections: [
      {
        heading: 'Information handled',
        paragraphs: [
          'The platform may handle account and contact details, profile and education information, resumes, job listings, applications, employer and company details, and technical information needed to operate and secure the service.',
        ],
      },
      {
        heading: 'How information is used',
        bullets: [
          'Create and maintain accounts and provide job-search and recruitment features.',
          'Route applications and resumes to the employer responsible for the job a candidate applied to.',
          'Review company and job listings, respond to support requests, and protect the platform against misuse.',
          'Meet legal obligations and maintain platform security.',
        ],
      },
      {
        heading: 'Resume and application sharing',
        paragraphs: [
          'A resume submitted with an application is shared with the employer handling that application. A resume is not discoverable by employers by default. A job seeker can explicitly enable resume discovery from their dashboard; only then can approved employer accounts find the profile and download its resume. The job seeker can turn discovery off at any time, which prevents new candidate-search access and downloads. This cannot retrieve copies employers already downloaded.',
        ],
      },
      {
        heading: 'Service providers and retention',
        paragraphs: [
          'Information may be processed by service providers that help operate the platform, subject to appropriate safeguards and only for relevant service purposes. Information is retained for as long as needed to provide the service, meet legal obligations, resolve disputes, and protect users; actual retention periods should be documented by the platform operator.',
        ],
      },
      {
        heading: 'Your choices and security',
        paragraphs: [
          'Use the account features available to review or update your information. To request access, correction, or deletion, contact the platform operator through its published official support channel. The operator should respond in accordance with applicable law.',
          'Reasonable technical and organizational safeguards should be used to protect personal information. No online service can guarantee absolute security.',
        ],
      },
      {
        heading: 'Draft status and contact',
        paragraphs: [
          'This is a general informational draft, not legal advice. The platform operator must confirm its legal identity, contact details, service providers, retention periods, and applicable jurisdiction, and obtain qualified legal review before treating this policy as final.',
        ],
      },
    ],
  },
};

export const LegalPage: React.FC<{ document: 'terms' | 'refund' | 'privacy' }> = ({ document }) => {
  const page = documents[document];

  return (
    <MainLayout>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <header className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">First Job Portal policies</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">{page.title}</h1>
          <p className="mt-4 text-base leading-7 text-slate-600">{page.introduction}</p>
        </header>

        <aside className="mb-8 rounded-xl border border-accent-200 bg-accent-50 px-4 py-3 text-sm leading-6 text-accent-900">
          Draft for informational purposes only. This page has not been reviewed by legal counsel and must be finalized by the platform operator before launch.
        </aside>

        <div className="space-y-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          {page.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-lg font-bold text-slate-900">{section.heading}</h2>
              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph} className="mt-3 text-sm leading-7 text-slate-600">{paragraph}</p>
              ))}
              {section.bullets && (
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-slate-600">
                  {section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                </ul>
              )}
            </section>
          ))}
        </div>
      </div>
    </MainLayout>
  );
};

export default LegalPage;
