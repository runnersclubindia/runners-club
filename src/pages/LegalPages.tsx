import React from 'react';
import { Link } from 'react-router-dom';

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
      <div className="pb-6 border-b border-[#2A2F25]">
        <p className="text-xs font-medium text-[#C8FF00] mb-2">
          Legal · Effective November 2026
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#F4F5F0]">
          PRIVACY POLICY
        </h1>
      </div>

      <div className="space-y-6 text-sm text-[#D6DBD0] leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#F4F5F0]">
            01. Demo Mode Local Storage
          </h2>
          <p>
            RUNNER&apos;S CLUB is currently running in <strong>DEMO MODE</strong>. Any profile details, running activities, competition enrollments, or contact messages you enter are stored exclusively in your browser&apos;s local storage and are not transmitted to an external backend server.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#F4F5F0]">
            02. Simulated Sign-In & Passwords
          </h2>
          <p>
            The sign-in and registration screens are frontend demonstrations designed to preview the user experience prior to connecting Supabase Authentication. Do not enter real passwords that you reuse on other websites.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#F4F5F0]">
            03. Future Production Data Handling
          </h2>
          <p>
            When RUNNER&apos;S CLUB connects to a live Supabase backend, only the profile fields, running distances, durations, and competition entries you explicitly submit will be stored to display your dashboard and club standings. You will be able to export or delete your account data at any time.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#F4F5F0]">
            04. Clearing Your Demo Data
          </h2>
          <p>
            You can wipe all local demo changes immediately from the{' '}
            <Link to="/profile" className="text-[#C8FF00] underline underline-offset-4">
              Runner Profile
            </Link>{' '}
            page using the Reset Demo Data button or by clearing site storage in your browser.
          </p>
        </section>
      </div>
    </div>
  );
};

export const TermsPage: React.FC = () => {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
      <div className="pb-6 border-b border-[#2A2F25]">
        <p className="text-xs font-medium text-[#C8FF00] mb-2">
          Legal · Effective November 2026
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#F4F5F0]">
          TERMS OF PARTICIPATION
        </h1>
      </div>

      <div className="space-y-6 text-sm text-[#D6DBD0] leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#F4F5F0]">
            01. Free Open Competitions
          </h2>
          <p>
            All weekly and monthly competitions displayed in this RUNNER&apos;S CLUB preview are free to enter. No payment gateway, subscription billing, or paid entry checkout exists in this application.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#F4F5F0]">
            02. Self-Reported Demo Activities
          </h2>
          <p>
            During Demo Mode, running distances, durations, and elevations are self-reported by participants locally in the browser. Automated GPS anti-cheat or fraud prevention verification is not active in this prototype.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#F4F5F0]">
            03. Personal Safety & Health
          </h2>
          <p>
            Running involves physical exertion and outdoor road or trail awareness. Participants are solely responsible for pacing responsibly, obeying local traffic rules, and consulting a medical professional before beginning any high-volume training block.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#F4F5F0]">
            04. Contact & Questions
          </h2>
          <p>
            If you have questions about these terms or club competition guidelines, reach out via our{' '}
            <Link to="/contact" className="text-[#C8FF00] underline underline-offset-4">
              Contact page
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
};
