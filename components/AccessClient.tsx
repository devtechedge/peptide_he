'use client';

import { useState } from 'react';
import Link from 'next/link';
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
          `Application recorded for ${data.institution.name}. Status is "pending_review" until verified in the Compliance Console.`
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
    <div className="bg-white min-h-screen">
      <section className="bg-[#06080d] text-white border-b border-[#1b2434] py-16">
        <div className="mx-auto max-w-[1360px] px-6 md:px-10 space-y-4">
          <p className="text-xs font-medium tracking-wide text-[#22d3ee]">
            Institutional Onboarding &amp; Access
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight">
            Verification precedes procurement.
          </h1>
          <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
            Kallisto Molecular exclusively serves accredited academic institutions, licensed biotech R&amp;D organisations, and analytical testing laboratories. Consumer and residential accounts are not permitted.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] px-6 md:px-10 py-14 grid grid-cols-1 lg:grid-cols-12 gap-14">
        {/* Application Form */}
        <section className="lg:col-span-7 space-y-6">
          <div className="space-y-2 border-b border-[#e1e6ed] pb-4">
            <h2 className="font-display text-3xl text-[#06080d]">
              Institutional Verification Application
            </h2>
            <p className="text-xs text-slate-600">
              All submitted organisations enter pending review and require compliance sign-off before any procurement action.
            </p>
          </div>

          {message && (
            <div className="border border-emerald-300 bg-emerald-50 p-4 text-xs text-emerald-900">
              {message}
            </div>
          )}
          {error && (
            <div className="border border-rose-300 bg-rose-50 p-4 text-xs text-rose-900">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label htmlFor="inst-name" className="block text-xs font-medium text-[#06080d]">
                Organisation Legal Name
              </label>
              <input
                id="inst-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Zurich Molecular Systems Institute"
                className="w-full h-11 px-3.5 border border-[#cbd5e1] text-sm focus:outline-none focus:border-[#0ea5b7]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="inst-type" className="block text-xs font-medium text-[#06080d]">
                  Institution Category
                </label>
                <select
                  id="inst-type"
                  value={type}
                  onChange={(e) => setType(e.target.value as InstitutionAccount['type'])}
                  className="w-full h-11 px-3 border border-[#cbd5e1] text-sm bg-white focus:outline-none focus:border-[#0ea5b7]"
                >
                  <option value="Academic University">Academic University</option>
                  <option value="Licensed Biotech R&D">Licensed Biotech R&amp;D</option>
                  <option value="Analytical Contract Lab">Analytical Contract Lab</option>
                  <option value="Hospital Research Dept">Hospital Research Dept</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="inst-jur" className="block text-xs font-medium text-[#06080d]">
                  Primary Jurisdiction
                </label>
                <select
                  id="inst-jur"
                  value={jurisdiction}
                  onChange={(e) => setJurisdiction(e.target.value as JurisdictionCode)}
                  className="w-full h-11 px-3 border border-[#cbd5e1] text-sm bg-white focus:outline-none focus:border-[#0ea5b7]"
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
                <label htmlFor="inst-reg" className="block text-xs font-medium text-[#06080d]">
                  Entity / Registry Identifier
                </label>
                <input
                  id="inst-reg"
                  required
                  value={registrationId}
                  onChange={(e) => setRegistrationId(e.target.value)}
                  placeholder="EORI / EIN / DSIR / Charity No."
                  className="w-full h-11 px-3.5 border border-[#cbd5e1] text-sm font-mono-data focus:outline-none focus:border-[#0ea5b7]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="inst-lic" className="block text-xs font-medium text-[#06080d]">
                  Licence / Permit Reference
                </label>
                <input
                  id="inst-lic"
                  required
                  value={licenceReference}
                  onChange={(e) => setLicenceReference(e.target.value)}
                  placeholder="e.g. CDSCO-F11 / ISO-17025"
                  className="w-full h-11 px-3.5 border border-[#cbd5e1] text-sm font-mono-data focus:outline-none focus:border-[#0ea5b7]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="inst-email" className="block text-xs font-medium text-[#06080d]">
                Official Institutional Email
              </label>
              <input
                id="inst-email"
                type="email"
                required
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="procurement@institution.edu"
                className="w-full h-11 px-3.5 border border-[#cbd5e1] text-sm focus:outline-none focus:border-[#0ea5b7]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="inst-docs" className="block text-xs font-medium text-[#06080d]">
                Supporting Document References (comma-separated)
              </label>
              <input
                id="inst-docs"
                required
                value={docsInput}
                onChange={(e) => setDocsInput(e.target.value)}
                className="w-full h-11 px-3.5 border border-[#cbd5e1] text-sm focus:outline-none focus:border-[#0ea5b7]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 bg-[#06080d] text-white text-sm font-medium hover:bg-[#1b2434] disabled:opacity-50 transition-colors"
            >
              {submitting ? 'Submitting Application…' : 'Submit Verification Request'}
            </button>
          </form>
        </section>

        {/* Active Session & Demo Institution Switcher */}
        <aside className="lg:col-span-5 space-y-8">
          <div className="bg-[#f5f7f9] border border-[#e1e6ed] p-6 space-y-4">
            <div className="flex items-baseline justify-between gap-4 border-b border-[#d5dce6] pb-3">
              <h3 className="font-display text-2xl text-[#06080d]">
                Current Session
              </h3>
              {session.authenticated && (
                <button
                  type="button"
                  onClick={clearSession}
                  className="text-xs font-medium text-slate-600 hover:text-[#06080d] underline"
                >
                  Sign Out
                </button>
              )}
            </div>
            <div className="text-xs space-y-1.5">
              <p className="text-slate-600">
                Actor: <span className="font-medium text-[#06080d]">{session.actorLabel}</span>
              </p>
              <p className="text-slate-600">
                Role: <span className="font-mono-data text-[#06080d]">{session.role}</span>
              </p>
            </div>
            <div className="flex flex-wrap gap-4 pt-2 text-xs">
              <Link href="/procurement" className="font-medium text-[#0ea5b7] underline">
                Open Procurement Workspace
              </Link>
              <Link href="/admin" className="font-medium text-[#06080d] underline">
                Compliance Console
              </Link>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-display text-2xl text-[#06080d]">
              Synthetic Demo Institutions
            </h3>
            <p className="text-xs text-slate-600">
              Preview institutional tenant isolation inside Procurement without bypassing server-side compliance gates.
            </p>
            <div className="divide-y divide-[#e1e6ed] border border-[#e1e6ed]">
              {institutions.map((inst) => (
                <div key={inst.id} className="p-4 space-y-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-sm font-medium text-[#06080d]">{inst.name}</p>
                    <span className="font-mono-data text-[11px] text-slate-500">
                      {inst.jurisdiction}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    {inst.type} · Status:{' '}
                    <span className="font-mono-data text-[#06080d]">{inst.status}</span>
                  </p>
                  {inst.isSyntheticDemo && (
                    <button
                      type="button"
                      onClick={() => activateDemoSession(inst.id)}
                      className="mt-1 px-3 py-1.5 border border-[#06080d] text-xs font-medium text-[#06080d] hover:bg-[#06080d] hover:text-white transition-colors"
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
  );
}
