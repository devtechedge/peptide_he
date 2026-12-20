'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Info } from 'lucide-react';
import { PageHero } from './PageHero';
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
  const [docsInput, setDocsInput] = useState('Institutional Registration Extract, Laboratory Licence');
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
    <div className="bg-[#faf9f6] min-h-screen text-[#161d27]">
      <PageHero
        eyebrow="Institutional Onboarding & Access"
        title="Verification precedes procurement."
        description="Kallisto Molecular exclusively serves accredited academic institutions, licensed biotech R&D organisations, and analytical testing laboratories. Consumer and residential accounts are not permitted."
      />

      <div className="mx-auto max-w-[1360px] px-6 md:px-10 py-14 space-y-10">
        <div className="bg-[#f2f0eb] border border-[#c8c1b4] p-4 flex items-start gap-3 text-xs text-[#252c36]">
          <Info className="h-4 w-4 text-[#0e6f75] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Demo Persistence Mode:</strong> Applications submitted here are stored locally in the demonstration JSON datastore (<code className="font-mono-data">/data/kallisto-store.json</code>, with in-memory fallback on read-only runtimes). It is not durable multi-instance production storage; do not submit confidential personal or corporate credentials.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14">
          {/* Application Form */}
          <section className="lg:col-span-7 space-y-6">
            <div className="space-y-1.5 border-b border-[#08101c] pb-4">
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#08101c]">
                Institutional Verification Application
              </h2>
              <p className="text-xs text-[#4f5866]">
                All submitted organisations enter pending review and require compliance sign-off before any procurement action.
              </p>
            </div>

            {message && (
              <div className="border border-[#155e42]/40 bg-[#eef6f2] p-4 text-xs text-[#155e42]">
                {message}
              </div>
            )}
            {error && (
              <div className="border border-[#8c2633]/40 bg-[#f9eff0] p-4 text-xs text-[#751d28]">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5 bg-white border border-[#ded9cf] p-6 sm:p-8">
              <div className="space-y-1.5">
                <label htmlFor="inst-name" className="block text-xs font-medium text-[#08101c]">
                  Organisation Legal Name
                </label>
                <input
                  id="inst-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Zurich Molecular Systems Institute"
                  className="w-full h-11 px-3.5 bg-[#faf9f6] border border-[#c8c1b4] text-sm text-[#08101c] focus:outline-none focus:border-[#0e6f75]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="inst-type" className="block text-xs font-medium text-[#08101c]">
                    Institution Category
                  </label>
                  <select
                    id="inst-type"
                    value={type}
                    onChange={(e) => setType(e.target.value as InstitutionAccount['type'])}
                    className="w-full h-11 px-3 bg-[#faf9f6] border border-[#c8c1b4] text-sm text-[#08101c] focus:outline-none focus:border-[#0e6f75]"
                  >
                    <option value="Academic University">Academic University</option>
                    <option value="Licensed Biotech R&D">Licensed Biotech R&amp;D</option>
                    <option value="Analytical Contract Lab">Analytical Contract Lab</option>
                    <option value="Hospital Research Dept">Hospital Research Dept</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="inst-jur" className="block text-xs font-medium text-[#08101c]">
                    Primary Jurisdiction
                  </label>
                  <select
                    id="inst-jur"
                    value={jurisdiction}
                    onChange={(e) => setJurisdiction(e.target.value as JurisdictionCode)}
                    className="w-full h-11 px-3 bg-[#faf9f6] border border-[#c8c1b4] text-sm text-[#08101c] focus:outline-none focus:border-[#0e6f75]"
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
                  <label htmlFor="inst-reg" className="block text-xs font-medium text-[#08101c]">
                    Entity / Registry Identifier
                  </label>
                  <input
                    id="inst-reg"
                    required
                    value={registrationId}
                    onChange={(e) => setRegistrationId(e.target.value)}
                    placeholder="EORI / EIN / DSIR / Charity No."
                    className="w-full h-11 px-3.5 bg-[#faf9f6] border border-[#c8c1b4] text-sm font-mono-data text-[#08101c] focus:outline-none focus:border-[#0e6f75]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="inst-lic" className="block text-xs font-medium text-[#08101c]">
                    Licence / Permit Reference
                  </label>
                  <input
                    id="inst-lic"
                    required
                    value={licenceReference}
                    onChange={(e) => setLicenceReference(e.target.value)}
                    placeholder="e.g. CDSCO-F11 / ISO-17025"
                    className="w-full h-11 px-3.5 bg-[#faf9f6] border border-[#c8c1b4] text-sm font-mono-data text-[#08101c] focus:outline-none focus:border-[#0e6f75]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="inst-email" className="block text-xs font-medium text-[#08101c]">
                  Official Institutional Email
                </label>
                <input
                  id="inst-email"
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="procurement@institution.edu"
                  className="w-full h-11 px-3.5 bg-[#faf9f6] border border-[#c8c1b4] text-sm text-[#08101c] focus:outline-none focus:border-[#0e6f75]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="inst-docs" className="block text-xs font-medium text-[#08101c]">
                  Supporting Document References (comma-separated)
                </label>
                <input
                  id="inst-docs"
                  required
                  value={docsInput}
                  onChange={(e) => setDocsInput(e.target.value)}
                  className="w-full h-11 px-3.5 bg-[#faf9f6] border border-[#c8c1b4] text-sm text-[#08101c] focus:outline-none focus:border-[#0e6f75]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 bg-[#08101c] text-[#f5f3ee] text-sm font-medium hover:bg-[#0e6f75] disabled:opacity-50 transition-colors"
              >
                {submitting ? 'Submitting Application…' : 'Submit Verification Request'}
              </button>
            </form>
          </section>

          {/* Active Session & Demo Institution Switcher */}
          <aside className="lg:col-span-5 space-y-8">
            <div className="bg-[#f2f0eb] border border-[#c8c1b4] p-6 space-y-4">
              <div className="flex items-baseline justify-between gap-4 border-b border-[#ded9cf] pb-3">
                <h3 className="font-display text-2xl font-medium text-[#08101c]">
                  Current Session
                </h3>
                {session.authenticated && (
                  <button
                    type="button"
                    onClick={clearSession}
                    className="text-xs font-medium text-[#4f5866] hover:text-[#08101c] underline underline-offset-4"
                  >
                    Sign Out
                  </button>
                )}
              </div>
              <div className="text-xs space-y-1.5">
                <p className="text-[#4f5866]">
                  Actor: <span className="font-medium text-[#08101c]">{session.actorLabel}</span>
                </p>
                <p className="text-[#4f5866]">
                  Role: <span className="font-mono-data text-[#08101c]">{session.role}</span>
                </p>
              </div>
              <div className="pt-2 flex flex-col gap-2 text-xs">
                <Link
                  href="/procurement"
                  className="inline-flex items-center gap-1.5 font-medium text-[#0e6f75] hover:text-[#08101c] transition-colors"
                >
                  <span>Open Procurement Workspace</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <p className="text-[11px] text-[#525c6b]">
                  Compliance approvals and jurisdiction holds are restricted to authorised staff; see{' '}
                  <Link href="/about#governance" className="underline underline-offset-2 hover:text-[#08101c]">
                    Governance &amp; Oversight
                  </Link>
                  .
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="font-display text-2xl font-medium text-[#08101c]">
                  Synthetic Demo Institutions
                </h3>
                <p className="text-xs text-[#4f5866]">
                  Preview institutional tenant isolation inside Procurement without bypassing server-side compliance gates.
                </p>
              </div>
              <div className="divide-y divide-[#ded9cf] border border-[#ded9cf] bg-white">
                {institutions.map((inst) => (
                  <div key={inst.id} className="p-4 space-y-2">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-sm font-medium text-[#08101c]">{inst.name}</p>
                      <span className="font-mono-data text-[11px] text-[#525c6b]">
                        {inst.jurisdiction}
                      </span>
                    </div>
                    <p className="text-xs text-[#4f5866]">
                      {inst.type} · Status:{' '}
                      <span className="font-mono-data text-[#08101c]">{inst.status}</span>
                    </p>
                    {inst.isSyntheticDemo && (
                      <button
                        type="button"
                        onClick={() => activateDemoSession(inst.id)}
                        className="mt-1 px-3 py-1.5 border border-[#08101c] text-xs font-medium text-[#08101c] hover:bg-[#08101c] hover:text-[#f5f3ee] transition-colors"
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
