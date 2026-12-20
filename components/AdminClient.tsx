'use client';

import { useState } from 'react';
import { Download, RotateCcw, ShieldAlert } from 'lucide-react';
import { ALLOWED_TRANSITIONS, ELIGIBILITY_STATE_LABELS } from '@/lib/domain/compliance';
import { EligibilityText } from './ComplianceChip';
import type {
  AuditLogEntry,
  EligibilityState,
  InstitutionAccount,
  JurisdictionEligibility,
  SessionInfo,
} from '@/lib/domain/types';

export function AdminClient({
  initialSession,
  initialMatrix,
  initialInstitutions,
  initialAuditLog,
  initialHold,
  initialChainValid,
}: {
  initialSession: SessionInfo;
  initialMatrix: JurisdictionEligibility[];
  initialInstitutions: InstitutionAccount[];
  initialAuditLog: AuditLogEntry[];
  initialHold: boolean;
  initialChainValid: boolean;
}) {
  const [session, setSession] = useState(initialSession);
  const [matrix, setMatrix] = useState(initialMatrix);
  const [institutions, setInstitutions] = useState(initialInstitutions);
  const [auditLog, setAuditLog] = useState(initialAuditLog);
  const [globalHold, setGlobalHold] = useState(initialHold);
  const [chainValid, setChainValid] = useState(initialChainValid);

  const [tab, setTab] = useState<'matrix' | 'institutions' | 'audit'>('matrix');
  const [jurFilter, setJurFilter] = useState<string>('ALL');
  const [selectedId, setSelectedId] = useState<string>(matrix[0]?.id ?? 'bpc-157:EU');
  const [reviewerNote, setReviewerNote] = useState('Documented legal basis reviewed.');
  const [claimEmail, setClaimEmail] = useState('');
  const [passcode, setPasscode] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const isAdmin =
    session.role === 'platform_admin' || session.role === 'compliance_reviewer';

  const refreshAdminData = async () => {
    const res = await fetch('/api/admin/eligibility');
    if (res.ok) {
      const data = await res.json();
      setMatrix(data.eligibilityMatrix ?? []);
      setGlobalHold(Boolean(data.globalEmergencyHold));
      setChainValid(Boolean(data.chainStatus?.valid));
      if (!data.restricted) {
        setInstitutions(data.institutions ?? []);
        setAuditLog(data.auditLog ?? []);
      }
    }
  };

  const handleAdminAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const useClaim = !session.adminClaimed && !session.envPasscodeConfigured;
      const payload = useClaim
        ? { mode: 'admin_claim', email: claimEmail, passcode }
        : { mode: 'admin_login', passcode };

      const res = await fetch('/api/auth/session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'KallistoMolecular',
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? 'Authentication failed.');
      } else {
        setSession(data);
        setPasscode('');
        await refreshAdminData();
        setStatusMsg('Authorised administrator session active.');
      }
    } catch {
      setErrorMsg('Network error authenticating session.');
    } finally {
      setBusy(false);
    }
  };

  const handleTransition = async (id: string, nextState: EligibilityState) => {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/admin/eligibility', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'KallistoMolecular',
        },
        body: JSON.stringify({
          id,
          nextState,
          reviewerNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? 'Transition rejected by compliance engine.');
      } else {
        await refreshAdminData();
        setStatusMsg(`Updated ${id} → ${ELIGIBILITY_STATE_LABELS[nextState]}.`);
      }
    } catch {
      setErrorMsg('Failed to update compliance state.');
    } finally {
      setBusy(false);
    }
  };

  const toggleHold = async () => {
    setBusy(true);
    setErrorMsg(null);
    try {
      const next = !globalHold;
      const res = await fetch('/api/admin/eligibility', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'KallistoMolecular',
        },
        body: JSON.stringify({
          action: 'toggle_emergency_hold',
          enabled: next,
          reason: next
            ? 'Manual emergency procurement hold triggered from Compliance Console.'
            : 'Emergency hold cleared following reviewer inspection.',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? 'Unable to toggle emergency hold.');
      } else {
        setGlobalHold(data.globalEmergencyHold);
        await refreshAdminData();
        setStatusMsg(
          data.globalEmergencyHold
            ? 'Emergency procurement hold engaged across all jurisdictions.'
            : 'Emergency procurement hold released.'
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const handleInstitutionReview = async (
    institutionId: string,
    status: InstitutionAccount['status']
  ) => {
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/admin/institutions', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'KallistoMolecular',
        },
        body: JSON.stringify({
          institutionId,
          status,
          reviewerNotes: `Status updated to ${status} by ${session.actorLabel}.`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? 'Unable to update institution status.');
      } else {
        await refreshAdminData();
        setStatusMsg(`Institution updated to ${status}.`);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleResetDemo = async () => {
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/admin/eligibility', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'KallistoMolecular',
        },
        body: JSON.stringify({ action: 'reset_demo' }),
      });
      if (res.ok) {
        await refreshAdminData();
        setStatusMsg('Reset workspace to default-unavailable compliance baseline.');
      }
    } finally {
      setBusy(false);
    }
  };

  const exportAuditJson = () => {
    const blob = new Blob([JSON.stringify(auditLog, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kallisto-audit-log.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredMatrix = matrix.filter(
    (m) => jurFilter === 'ALL' || m.jurisdiction === jurFilter
  );
  const selectedRow = matrix.find((m) => m.id === selectedId) ?? filteredMatrix[0];

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#06080d] text-white border-b border-[#1b2434] py-16">
        <div className="mx-auto max-w-[1360px] px-6 md:px-10 space-y-4">
          <p className="text-xs font-medium tracking-wide text-[#22d3ee]">
            Governance &amp; Compliance Console
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight">
            Eligibility gates &amp; audit trail.
          </h1>
          <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
            Manage compound × jurisdiction review states, institutional verifications, emergency procurement holds, and the SHA-256 hash-chained audit ledger.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] px-6 md:px-10 py-14 space-y-10">
        {!isAdmin ? (
          <div className="max-w-lg border border-[#e1e6ed] bg-[#f8fafc] p-8 space-y-6">
            <div className="space-y-2">
              <h2 className="font-display text-3xl text-[#06080d]">
                {!session.adminClaimed && !session.envPasscodeConfigured
                  ? 'Initial Administrator Setup'
                  : 'Administrator Sign-In'}
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                {!session.adminClaimed && !session.envPasscodeConfigured
                  ? 'No administrator passcode is configured in environment variables yet. Claim the first administrator credential below (stored as a salted scrypt hash). This setup locks automatically once claimed.'
                  : 'Enter your authorised administrator passcode to unlock compliance state transitions, institution approvals, emergency hold controls, and the full audit ledger.'}
              </p>
            </div>

            {errorMsg && (
              <div className="border border-rose-300 bg-rose-50 p-3 text-xs text-rose-900">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleAdminAuth} className="space-y-4">
              {!session.adminClaimed && !session.envPasscodeConfigured && (
                <div className="space-y-1.5">
                  <label htmlFor="admin-email" className="block text-xs font-medium text-[#06080d]">
                    Compliance Officer Email
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    required
                    value={claimEmail}
                    onChange={(e) => setClaimEmail(e.target.value)}
                    placeholder="compliance@institution.org"
                    className="w-full h-11 px-3.5 bg-white border border-[#cbd5e1] text-sm focus:outline-none focus:border-[#0ea5b7]"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="admin-passcode" className="block text-xs font-medium text-[#06080d]">
                  {!session.adminClaimed && !session.envPasscodeConfigured
                    ? 'Choose Administrator Passcode (min 8 chars)'
                    : 'Administrator Passcode'}
                </label>
                <input
                  id="admin-passcode"
                  type="password"
                  required
                  minLength={!session.adminClaimed && !session.envPasscodeConfigured ? 8 : 1}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  className="w-full h-11 px-3.5 bg-white border border-[#cbd5e1] text-sm focus:outline-none focus:border-[#0ea5b7]"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full py-3 bg-[#06080d] text-white text-sm font-medium hover:bg-[#1b2434] disabled:opacity-50 transition-colors"
              >
                {busy
                  ? 'Verifying…'
                  : !session.adminClaimed && !session.envPasscodeConfigured
                  ? 'Claim Administrator Access'
                  : 'Sign In to Compliance Console'}
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Top Emergency Control Strip */}
            <div className="flex flex-wrap items-center justify-between gap-4 border border-[#e1e6ed] bg-[#f5f7f9] p-5">
              <div className="space-y-1">
                <p className="text-xs text-slate-500">
                  Signed in as <span className="font-medium text-[#06080d]">{session.actorLabel}</span> · Hash chain:{' '}
                  <span className={chainValid ? 'text-emerald-700 font-medium' : 'text-rose-700 font-medium'}>
                    {chainValid ? '● Verified Intact' : '✕ Integrity Broken'}
                  </span>
                </p>
                <p className="text-sm font-medium text-[#06080d]">
                  Emergency Procurement Switch:{' '}
                  <span className={globalHold ? 'text-rose-700' : 'text-emerald-700'}>
                    {globalHold ? 'HOLD ENGAGED' : 'Normal Gate Operations'}
                  </span>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={busy}
                  onClick={toggleHold}
                  className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium transition-colors ${
                    globalHold
                      ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                      : 'bg-rose-700 text-white hover:bg-rose-800'
                  }`}
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  <span>{globalHold ? 'Release Hold' : 'Engage Emergency Hold'}</span>
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleResetDemo}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#cbd5e1] bg-white text-xs font-medium text-[#06080d] hover:border-[#06080d] transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset Baseline</span>
                </button>
              </div>
            </div>

            {statusMsg && (
              <div className="border border-emerald-300 bg-emerald-50 p-3.5 text-xs text-emerald-900">
                {statusMsg}
              </div>
            )}
            {errorMsg && (
              <div className="border border-rose-300 bg-rose-50 p-3.5 text-xs text-rose-900">
                {errorMsg}
              </div>
            )}

            {/* Tabs */}
            <div className="flex items-center gap-2 border-b border-[#e1e6ed]">
              {(
                [
                  { id: 'matrix', label: `Eligibility Matrix (${matrix.length})` },
                  { id: 'institutions', label: `Institutions (${institutions.length})` },
                  { id: 'audit', label: `Audit Log (${auditLog.length})` },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`px-4 py-3 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
                    tab === t.id
                      ? 'border-[#06080d] text-[#06080d]'
                      : 'border-transparent text-slate-500 hover:text-[#06080d]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {tab === 'matrix' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-7 space-y-4">
                  <div className="flex items-center gap-2">
                    {['ALL', 'EU', 'UK', 'US', 'IN'].map((j) => (
                      <button
                        key={j}
                        type="button"
                        onClick={() => setJurFilter(j)}
                        className={`px-3 py-1.5 text-xs font-medium border ${
                          jurFilter === j
                            ? 'bg-[#06080d] text-white border-[#06080d]'
                            : 'bg-white text-slate-700 border-[#cbd5e1]'
                        }`}
                      >
                        {j}
                      </button>
                    ))}
                  </div>
                  <div className="max-h-[520px] overflow-y-auto border border-[#e1e6ed] divide-y divide-[#e1e6ed]">
                    {filteredMatrix.map((row) => (
                      <button
                        key={row.id}
                        type="button"
                        onClick={() => setSelectedId(row.id)}
                        className={`w-full text-left px-4 py-3 flex items-center justify-between gap-4 text-xs transition-colors ${
                          selectedRow?.id === row.id ? 'bg-[#f1f5f9]' : 'hover:bg-[#f8fafc]'
                        }`}
                      >
                        <span className="font-mono-data font-medium text-[#06080d]">
                          {row.id}
                        </span>
                        <EligibilityText state={row.state} />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5">
                  {selectedRow && (
                    <div className="border border-[#e1e6ed] p-6 space-y-5 bg-[#f8fafc]">
                      <div>
                        <p className="font-mono-data text-xs text-slate-500">
                          Selected Gate
                        </p>
                        <h3 className="font-display text-3xl text-[#06080d] mt-1">
                          {selectedRow.id}
                        </h3>
                        <div className="mt-2">
                          <EligibilityText state={selectedRow.state} />
                        </div>
                      </div>

                      <div className="space-y-1.5 text-xs">
                        <p className="font-medium text-[#06080d]">Documented Legal Basis</p>
                        <p className="text-slate-600">{selectedRow.legalBasis}</p>
                      </div>

                      <div className="space-y-1.5 text-xs">
                        <p className="font-medium text-[#06080d]">Required Licences</p>
                        <p className="text-slate-600">
                          {selectedRow.requiredLicences.join(' · ')}
                        </p>
                      </div>

                      <div className="space-y-1.5">
                        <label htmlFor="reviewer-note" className="block text-xs font-medium text-[#06080d]">
                          Reviewer Decision Note
                        </label>
                        <textarea
                          id="reviewer-note"
                          rows={2}
                          value={reviewerNote}
                          onChange={(e) => setReviewerNote(e.target.value)}
                          className="w-full p-2.5 bg-white border border-[#cbd5e1] text-xs focus:outline-none focus:border-[#0ea5b7]"
                        />
                      </div>

                      <div className="space-y-2">
                        <p className="text-xs font-medium text-[#06080d]">
                          Permitted State Transitions
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {ALLOWED_TRANSITIONS[selectedRow.state].map((next) => (
                            <button
                              key={next}
                              type="button"
                              disabled={busy}
                              onClick={() => handleTransition(selectedRow.id, next)}
                              className="px-3 py-2 text-xs font-medium bg-[#06080d] text-white hover:bg-[#0ea5b7] transition-colors disabled:opacity-50"
                            >
                              Move → {ELIGIBILITY_STATE_LABELS[next]}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === 'institutions' && (
              <div className="divide-y divide-[#e1e6ed] border border-[#e1e6ed]">
                {institutions.map((inst) => (
                  <div
                    key={inst.id}
                    className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-[#06080d]">{inst.name}</p>
                      <p className="text-slate-600">
                        {inst.type} · {inst.jurisdiction} · {inst.registrationId} ·{' '}
                        <span className="font-mono-data text-[#06080d]">{inst.status}</span>
                      </p>
                      <p className="text-slate-500">Licence: {inst.licenceReference}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(['verified', 'suspended', 'rejected'] as const).map((s) => (
                        <button
                          key={s}
                          type="button"
                          disabled={busy || inst.status === s}
                          onClick={() => handleInstitutionReview(inst.id, s)}
                          className="px-3 py-1.5 border border-[#cbd5e1] bg-white font-medium text-[#06080d] hover:bg-[#06080d] hover:text-white disabled:opacity-40 transition-colors"
                        >
                          Mark {s}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'audit' && (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={exportAuditJson}
                    className="inline-flex items-center gap-2 px-4 py-2 border border-[#06080d] text-xs font-medium text-[#06080d] hover:bg-[#06080d] hover:text-white transition-colors"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download Audit JSON</span>
                  </button>
                </div>
                <div className="divide-y divide-[#e1e6ed] border border-[#e1e6ed]">
                  {auditLog.map((entry) => (
                    <div key={entry.id} className="p-4 space-y-1 text-xs">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-mono-data font-semibold text-[#06080d]">
                          {entry.action}
                        </span>
                        <span className="font-mono-data text-slate-500">
                          {entry.timestamp}
                        </span>
                      </div>
                      <p className="text-slate-700">{entry.summary}</p>
                      <p className="font-mono-data text-[11px] text-slate-500 truncate">
                        Actor: {entry.actor} ({entry.actorRole}) · Hash: {entry.hash.slice(0, 20)}…
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
