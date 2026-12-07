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
            01. Account &amp; Authentication Data
          </h2>
          <p>
            RUNNER&apos;S CLUB uses Supabase Authentication to manage member sign-in and password security. Your email address is kept private within Supabase Auth and is never exposed on public leaderboards or other members&apos; profiles.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#F4F5F0]">
            02. Runner Profiles &amp; Activity Logs
          </h2>
          <p>
            When you create a profile or log a running activity, your display name, handle, city, division, distance, duration, and elevation totals are stored in PostgreSQL and displayed on club leaderboards. Row Level Security ensures only your authenticated account can edit your profile or delete your logged activities.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#F4F5F0]">
            03. Support Inquiries
          </h2>
          <p>
            Messages submitted through the Contact form are stored in the <code className="font-mono text-[#F4F5F0]">contact_messages</code> table and restricted by Row Level Security so only verified club administrators can read them.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#F4F5F0]">
            04. Managing Your Data
          </h2>
          <p>
            You can update your runner profile and remove individual logged runs directly from your{' '}
            <Link to="/profile" className="text-[#C8FF00] underline underline-offset-4">
              Runner Profile
            </Link>{' '}
            and{' '}
            <Link to="/dashboard" className="text-[#C8FF00] underline underline-offset-4">
              Dashboard
            </Link>
            .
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
            All weekly and monthly running competitions hosted on RUNNER&apos;S CLUB are free to enter. There are no paid entry fees, subscription paywalls, or payment gateways active on this platform.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#F4F5F0]">
            02. Honor-System Activity Logging
          </h2>
          <p>
            Running distances, durations, and elevation gains are self-reported by participants. Club administrators may manually review and flag anomalous entries to exclude them from public standings. Automated GPS anti-cheat or fraud prevention is not active.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#F4F5F0]">
            03. Personal Safety &amp; Health
          </h2>
          <p>
            Running involves physical exertion and road or trail awareness. Participants are solely responsible for pacing responsibly, obeying local traffic rules, and consulting a medical professional before beginning any high-volume training block.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#F4F5F0]">
            04. Contact &amp; Questions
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
