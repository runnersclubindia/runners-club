import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Send } from 'lucide-react';
import { useClub } from '../context/ClubContext';

export const ContactPage: React.FC = () => {
  const { submitContactForm } = useClub();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Competition Rules');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please enter a message of at least 10 characters.');
      return;
    }

    setSubmitting(true);
    const result = await submitContactForm({
      name: name.trim(),
      email: email.trim(),
      topic,
      message: message.trim(),
    });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error ?? 'Failed to submit inquiry.');
      return;
    }

    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs font-medium text-[#C8FF00] mb-2">
              Club Support · RUNNER&apos;S CLUB
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#F4F5F0]">
              GET IN TOUCH
            </h1>
            <p className="mt-3 text-sm text-[#A3A89E] leading-relaxed">
              Questions about weekly competition rules, club partnerships, or your runner profile? Send a message directly to the club administrators.
            </p>
          </div>

          <div className="space-y-4 pt-4 border-t border-[#2A2F25] text-sm">
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#C8FF00] mt-1 shrink-0" />
              <div>
                <p className="font-semibold text-[#F4F5F0]">General &amp; Competition Desk</p>
                <p className="text-[#A3A89E] font-mono text-xs mt-0.5">
                  support@runnersclub.app
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#C8FF00] mt-1 shrink-0" />
              <div>
                <p className="font-semibold text-[#F4F5F0]">Club Operations</p>
                <p className="text-[#A3A89E] text-xs mt-0.5">
                  Global Virtual Club · Open Weekly &amp; Monthly Ladders
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-[#131512] border border-[#2A2F25] rounded-2xl p-6 sm:p-8">
          {submitted ? (
            <div className="py-10 text-center space-y-4">
              <CheckCircle2 className="w-10 h-10 text-[#C8FF00] mx-auto" />
              <h2 className="font-display text-3xl font-bold text-[#F4F5F0]">
                Inquiry Received
              </h2>
              <p className="text-sm text-[#A3A89E] max-w-md mx-auto">
                Your message has been saved to our support inbox. Club administrators can review it in the Admin Dashboard and follow up by email.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#191C17] border border-[#5B7034] text-xs font-semibold text-[#C8FF00] cursor-pointer"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div>
                <h2 className="font-display text-2xl font-bold text-[#F4F5F0]">
                  Send a Message
                </h2>
                <p className="text-xs text-[#A3A89E] mt-0.5">
                  Submitted directly to our club support queue.
                </p>
              </div>

              {error && (
                <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-500/40 text-xs text-red-200">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="c-name" className="block text-xs font-medium text-[#D6DBD0]">
                    Your Name
                  </label>
                  <input
                    id="c-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0] focus:outline-none focus:border-[#C8FF00]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="c-email" className="block text-xs font-medium text-[#D6DBD0]">
                    Email Address
                  </label>
                  <input
                    id="c-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@example.com"
                    className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0] focus:outline-none focus:border-[#C8FF00]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="c-topic" className="block text-xs font-medium text-[#D6DBD0]">
                  Topic
                </label>
                <select
                  id="c-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0] focus:outline-none focus:border-[#C8FF00]"
                >
                  <option value="Competition Rules">Competition Rules &amp; Scoring</option>
                  <option value="Run Clubs & Teams">Run Clubs &amp; Group Partnerships</option>
                  <option value="Technical Feedback">Technical Feedback</option>
                  <option value="General Inquiry">General Inquiry</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="c-msg" className="block text-xs font-medium text-[#D6DBD0]">
                  Message
                </label>
                <textarea
                  id="c-msg"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can we help?"
                  className="w-full p-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0] placeholder:text-[#6E7469] focus:outline-none focus:border-[#C8FF00]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[48px] px-6 py-3 rounded-xl bg-[#C8FF00] text-[#0B0C0A] text-sm font-bold hover:bg-[#D6FF3D] disabled:opacity-50 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Sending...' : 'Submit Inquiry'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
