'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Info } from 'lucide-react';
import { EditorialReveal, HairlineRule } from './MotionPrimitives';
import type { InstitutionAccount, JurisdictionCode, SessionInfo } from '@/lib/domain/types';

export function AccessClient({
  initialInstitutions,
  initialSession,
}: {
  initialInstitutions: InstitutionAccount[];
  initialSession: SessionInfo;
}) {
  const [institutions, setInstitutions] = useState(initialInstitutions);
  const [session, setSession] = useState(initialSession);
  const [name, setName] = useState('');
  const [type, setType] = useState<InstitutionAccount['type']>('Academic University');
  const [jurisdiction, setJurisdiction] = useState<JurisdictionCode>('EU');
  const [registrationId, setRegistrationId] = useState('');
  const [licenceReference, setLicenceReference] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [docsInput, setDocsInput] = useState(
    'Institutional Registration Extract, Laboratory Licence'
  );
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);
    setError(null);
    try {
      const submittedDocuments = docsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await fetch('/api/institutions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'KallistoMolecular',
        },
        body: JSON.stringify({
          name,
          type,
          jurisdiction,
          registrationId,
          licenceReference,
          contactEmail,
          submittedDocuments,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Could not submit application.');
      } else {
        setInstitutions((prev) => [data.institution, ...prev]);
        setMessage(
          `Application recorded for ${data.institution.name}. Status is "pending_review" until verified by a compliance officer.`
        );
        setName('');
        setRegistrationId('');
        setLicenceReference('');
        setContactEmail('');
      }
    } catch {
      setError('Network error submitting institutional verification request.');
    } finally {
      setSubmitting(false);
    }
  };

  const activateDemoSession = async (instId: string) => {
    setError(null);
    setMessage(null);
    const res = await fetch('/api/auth/session', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'KallistoMolecular',
      },
      body: JSON.stringify({ mode: 'demo_institution', institutionId: instId }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? 'Unable to switch demo session.');
    } else {
      setSession(data);
      setMessage(`Active institutional viewer session: ${data.actorLabel}.`);
    }
  };

  const clearSession = async () => {
    await fetch('/api/auth/session', {
      method: 'DELETE',
      headers: { 'X-Requested-With': 'KallistoMolecular' },
    });
    setSession({
      ...session,
      authenticated: false,
      role: 'public',
      actorLabel: 'Public Visitor',
      institutionId: null,
    });
    setMessage('Signed out to public visitor view.');
  };

  return (
    <div className="bg-paper min-h-screen text-primary">
      {/* Calm Light Workspace Opening */}
      <section
        data-header-surface="light"
        className="bg-paper border-b border-hairline pt-12 pb-12 lg:pt-16 lg:pb-14"
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <EditorialReveal className="max-w-3xl space-y-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-petrol">
              Institutional Onboarding &amp; Access
            </p>
            <h1 className="font-serif text-[clamp(2.35rem,4.4vw,3.9rem)] leading-[1.06] tracking-[-0.025em] text-ink [text-wrap:balance]">
              Verification precedes{' '}
              <em className="italic text-petrol">procurement.</em>
            </h1>
            <p className="text-[15px] sm:text-[16px] leading-[1.68] text-secondary">
              Kallisto Molecular exclusively serves accredited academic institutions,
              licensed biotech R&amp;D organisations, and analytical testing laboratories.
              Consumer and residential accounts are not permitted.
            </p>
          </EditorialReveal>
          <HairlineRule className="mt-10" />
        </div>
      </section>

      <div
        data-header-surface="light"
        className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-14 space-y-10"
      >
        <div className="bg-mineral border border-hairline-strong rounded-[2px] p-4 flex items-start gap-3 text-[12px] text-secondary">
          <Info className="h-4 w-4 text-petrol shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-ink">Demo Persistence Mode:</strong> Applications
            submitted here are stored locally in the demonstration JSON datastore (
            <code className="font-mono text-ink">/data/kallisto-store.json</code>, with
            in-memory fallback on read-only runtimes). It is not durable multi-instance
            production storage; do not submit confidential personal or corporate
            credentials.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14">
          {/* Application Form */}
          <section className="lg:col-span-7 space-y-6">
            <div className="space-y-1.5 border-b border-ink pb-4">
              <h2 className="font-serif text-[32px] leading-tight text-ink">
                Institutional Verification Application
              </h2>
              <p className="text-[12px] text-secondary">
                All submitted organisations enter pending review and require compliance
                sign-off before any procurement action.
              </p>
            </div>

            {message && (
              <div className="border border-verified/30 bg-verified-bg rounded-[2px] p-4 text-[12px] text-verified">
                {message}
              </div>
            )}
            {error && (
              <div className="border border-blocked/30 bg-blocked-bg rounded-[2px] p-4 text-[12px] text-blocked">
                {error}
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="space-y-5 bg-surface border border-hairline-strong rounded-[2px] p-6 sm:p-8"
            >
              <div className="space-y-1.5">
                <label htmlFor="inst-name" className="block text-[12px] font-medium text-ink">
                  Organisation Legal Name
                </label>
                <input
                  id="inst-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Zurich Molecular Systems Institute"
                  className="w-full h-11 px-3.5 bg-paper border border-hairline-strong rounded-[2px] text-[13px] text-ink focus:outline-none focus:border-petrol"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="inst-type" className="block text-[12px] font-medium text-ink">
                    Institution Category
                  </label>
                  <select
                    id="inst-type"
                    value={type}
                    onChange={(e) => setType(e.target.value as InstitutionAccount['type'])}
                    className="w-full h-11 px-3 bg-paper border border-hairline-strong rounded-[2px] text-[13px] text-ink focus:outline-none focus:border-petrol"
                  >
                    <option value="Academic University">Academic University</option>
                    <option value="Licensed Biotech R&D">Licensed Biotech R&amp;D</option>
                    <option value="Analytical Contract Lab">Analytical Contract Lab</option>
                    <option value="Hospital Research Dept">Hospital Research Dept</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="inst-jur" className="block text-[12px] font-medium text-ink">
                    Primary Jurisdiction
                  </label>
                  <select
                    id="inst-jur"
                    value={jurisdiction}
                    onChange={(e) => setJurisdiction(e.target.value as JurisdictionCode)}
                    className="w-full h-11 px-3 bg-paper border border-hairline-strong rounded-[2px] text-[13px] text-ink focus:outline-none focus:border-petrol"
                  >
                    <option value="EU">EU — EMA / REACH</option>
                    <option value="UK">UK — MHRA</option>
                    <option value="US">US — FDA</option>
                    <option value="IN">IN — CDSCO (Form 11 / DSIR)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="inst-reg" className="block text-[12px] font-medium text-ink">
                    Entity / Registry Identifier
                  </label>
                  <input
                    id="inst-reg"
                    required
                    value={registrationId}
                    onChange={(e) => setRegistrationId(e.target.value)}
                    placeholder="EORI / EIN / DSIR / Charity No."
                    className="w-full h-11 px-3.5 bg-paper border border-hairline-strong rounded-[2px] text-[13px] font-mono text-ink focus:outline-none focus:border-petrol"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="inst-lic" className="block text-[12px] font-medium text-ink">
                    Licence / Permit Reference
                  </label>
                  <input
                    id="inst-lic"
                    required
                    value={licenceReference}
                    onChange={(e) => setLicenceReference(e.target.value)}
                    placeholder="e.g. CDSCO-F11 / ISO-17025"
                    className="w-full h-11 px-3.5 bg-paper border border-hairline-strong rounded-[2px] text-[13px] font-mono text-ink focus:outline-none focus:border-petrol"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="inst-email" className="block text-[12px] font-medium text-ink">
                  Official Institutional Email
                </label>
                <input
                  id="inst-email"
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="procurement@institution.edu"
                  className="w-full h-11 px-3.5 bg-paper border border-hairline-strong rounded-[2px] text-[13px] text-ink focus:outline-none focus:border-petrol"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="inst-docs" className="block text-[12px] font-medium text-ink">
                  Supporting Document References (comma-separated)
                </label>
                <input
                  id="inst-docs"
                  required
                  value={docsInput}
                  onChange={(e) => setDocsInput(e.target.value)}
                  className="w-full h-11 px-3.5 bg-paper border border-hairline-strong rounded-[2px] text-[13px] text-ink focus:outline-none focus:border-petrol"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 bg-ink text-on-ink rounded-[2px] text-[13px] font-medium hover:bg-petrol disabled:opacity-50 transition-colors cursor-pointer"
              >
                {submitting ? 'Submitting Application…' : 'Submit Verification Request'}
              </button>
            </form>
          </section>

          {/* Active Session & Demo Institution Switcher */}
          <aside className="lg:col-span-5 space-y-8">
            <div className="bg-mineral border border-hairline-strong rounded-[2px] p-6 space-y-4">
              <div className="flex items-baseline justify-between gap-4 border-b border-hairline-strong pb-3">
                <h3 className="font-serif text-[24px] text-ink">Current Session</h3>
                {session.authenticated && (
                  <button
                    type="button"
                    onClick={clearSession}
                    className="text-[12px] font-medium text-secondary hover:text-ink underline underline-offset-4 cursor-pointer"
                  >
                    Sign Out
                  </button>
                )}
              </div>
              <div className="text-[12px] space-y-1.5">
                <p className="text-secondary">
                  Actor: <span className="font-medium text-ink">{session.actorLabel}</span>
                </p>
                <p className="text-secondary">
                  Role: <span className="font-mono text-ink">{session.role}</span>
                </p>
              </div>
              <div className="pt-2 flex flex-col gap-2 text-[12px]">
                <Link
                  href="/procurement"
                  className="inline-flex items-center gap-1.5 font-medium text-petrol hover:text-ink transition-colors"
                >
                  <span>Open Procurement Workspace</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <p className="text-[11px] text-muted">
                  Compliance approvals and jurisdiction holds are restricted to authorised
                  staff; see{' '}
                  <Link
                    href="/about#governance"
                    className="underline underline-offset-2 hover:text-ink"
                  >
                    Governance &amp; Oversight
                  </Link>
                  .
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="font-serif text-[24px] text-ink">
                  Synthetic Demo Institutions
                </h3>
                <p className="text-[12px] text-secondary">
                  Preview institutional tenant isolation inside Procurement without
                  bypassing server-side compliance gates.
                </p>
              </div>
              <div className="divide-y divide-hairline border border-hairline-strong rounded-[2px] bg-surface">
                {institutions.map((inst) => (
                  <div key={inst.id} className="p-4 space-y-2">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-[14px] font-medium text-ink">{inst.name}</p>
                      <span className="font-mono text-[11px] text-muted">
                        {inst.jurisdiction}
                      </span>
                    </div>
                    <p className="text-[12px] text-secondary">
                      {inst.type} · Status:{' '}
                      <span className="font-mono text-ink">{inst.status}</span>
                    </p>
                    {inst.isSyntheticDemo && (
                      <button
                        type="button"
                        onClick={() => activateDemoSession(inst.id)}
                        className="mt-1 px-3 py-1.5 border border-ink rounded-[2px] text-[12px] font-medium text-ink hover:bg-ink hover:text-on-ink transition-colors cursor-pointer"
                      >
                        Preview as Demo Institution
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
