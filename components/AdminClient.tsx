'use client';

import { useState } from 'react';
import { Download, Info, RotateCcw, ShieldAlert } from 'lucide-react';
import { ALLOWED_TRANSITIONS, ELIGIBILITY_STATE_LABELS } from '@/lib/domain/compliance';
import { EligibilityText } from './ComplianceChip';
import { HairlineRule } from './MotionPrimitives';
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
    <div className="bg-paper min-h-screen text-primary">
      {/* Restrained Light Operational Console Header */}
      <section
        data-header-surface="mineral"
        className="bg-mineral border-b border-hairline-strong pt-12 pb-10 lg:pt-14 lg:pb-12"
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 space-y-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-petrol">
            Authorised Governance Console · Restricted
          </p>
          <h1 className="font-serif text-[clamp(2.2rem,3.8vw,3.3rem)] leading-[1.08] tracking-[-0.02em] text-ink">
            Eligibility gates &amp; audit trail.
          </h1>
          <p className="max-w-2xl text-[14px] sm:text-[15px] leading-relaxed text-secondary">
            Server-authenticated console for compound × jurisdiction review states,
            institutional verifications, emergency procurement holds, and the SHA-256
            hash-chained audit ledger.
          </p>
          <HairlineRule className="pt-4" colorClass="bg-hairline-strong" />
        </div>
      </section>

      <div
        data-header-surface="light"
        className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-12 space-y-10"
      >
        <div className="bg-mineral border border-hairline-strong rounded-[2px] p-4 flex items-start gap-3 text-[12px] text-secondary">
          <Info className="h-4 w-4 text-petrol shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-ink">Demo Persistence Mode:</strong> Compliance state,
            scrypt administrator hash, and the hash-chained audit log persist to the local
            file store (
            <code className="font-mono text-ink">/data/kallisto-store.json</code>, with
            in-memory fallback). Production deployment requires an external ACID database,
            hardware-backed MFA/SSO, and managed secret rotation.
          </p>
        </div>

        {!isAdmin ? (
          <div className="max-w-lg border border-hairline-strong rounded-[2px] bg-surface p-8 space-y-6">
            <div className="space-y-2">
              <h2 className="font-serif text-[28px] text-ink">
                {!session.adminClaimed && !session.envPasscodeConfigured
                  ? 'Initial Administrator Setup'
                  : 'Administrator Sign-In'}
              </h2>
              <p className="text-[12px] text-secondary leading-relaxed">
                {!session.adminClaimed && !session.envPasscodeConfigured
                  ? 'No administrator passcode is configured in environment variables yet. Claim the first administrator credential below (stored as a salted scrypt hash). This setup locks automatically once claimed.'
                  : 'Enter your authorised administrator passcode to unlock compliance state transitions, institution approvals, emergency hold controls, and the full audit ledger.'}
              </p>
            </div>

            {errorMsg && (
              <div className="border border-blocked/30 bg-blocked-bg rounded-[2px] p-3 text-[12px] text-blocked">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleAdminAuth} className="space-y-4">
              {!session.adminClaimed && !session.envPasscodeConfigured && (
                <div className="space-y-1.5">
                  <label htmlFor="admin-email" className="block text-[12px] font-medium text-ink">
                    Compliance Officer Email
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    required
                    value={claimEmail}
                    onChange={(e) => setClaimEmail(e.target.value)}
                    placeholder="compliance@institution.org"
                    className="w-full h-11 px-3.5 bg-paper border border-hairline-strong rounded-[2px] text-[13px] text-ink focus:outline-none focus:border-petrol"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="admin-passcode" className="block text-[12px] font-medium text-ink">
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
                  className="w-full h-11 px-3.5 bg-paper border border-hairline-strong rounded-[2px] text-[13px] text-ink focus:outline-none focus:border-petrol"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full py-3 bg-ink text-on-ink rounded-[2px] text-[13px] font-medium hover:bg-petrol disabled:opacity-50 transition-colors cursor-pointer"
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
            <div className="flex flex-wrap items-center justify-between gap-4 border border-hairline-strong rounded-[2px] bg-mineral p-5">
              <div className="space-y-1">
                <p className="text-[12px] text-secondary">
                  Signed in as <span className="font-medium text-ink">{session.actorLabel}</span>{' '}
                  · Hash chain:{' '}
                  <span className={chainValid ? 'text-verified font-medium' : 'text-blocked font-medium'}>
                    {chainValid ? '● Verified Intact' : '✕ Integrity Broken'}
                  </span>
                </p>
                <p className="text-[14px] font-medium text-ink">
                  Emergency Procurement Switch:{' '}
                  <span className={globalHold ? 'text-blocked' : 'text-verified'}>
                    {globalHold ? 'HOLD ENGAGED' : 'Normal Gate Operations'}
                  </span>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={busy}
                  onClick={toggleHold}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-[2px] text-[12px] font-medium transition-colors cursor-pointer ${
                    globalHold
                      ? 'bg-verified text-on-ink hover:bg-petrol'
                      : 'bg-blocked text-on-ink hover:opacity-90'
                  }`}
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  <span>{globalHold ? 'Release Hold' : 'Engage Emergency Hold'}</span>
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleResetDemo}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-hairline-strong rounded-[2px] bg-surface text-[12px] font-medium text-ink hover:border-ink transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset Baseline</span>
                </button>
              </div>
            </div>

            {statusMsg && (
              <div className="border border-verified/30 bg-verified-bg rounded-[2px] p-3.5 text-[12px] text-verified">
                {statusMsg}
              </div>
            )}
            {errorMsg && (
              <div className="border border-blocked/30 bg-blocked-bg rounded-[2px] p-3.5 text-[12px] text-blocked">
                {errorMsg}
              </div>
            )}

            {/* Tabs */}
            <div className="flex items-center gap-2 border-b border-hairline-strong overflow-x-auto">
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
                  className={`px-4 py-3 text-[12px] font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                    tab === t.id
                      ? 'border-petrol text-ink'
                      : 'border-transparent text-muted hover:text-ink'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {tab === 'matrix' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-7 space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {['ALL', 'EU', 'UK', 'US', 'IN'].map((j) => (
                      <button
                        key={j}
                        type="button"
                        onClick={() => setJurFilter(j)}
                        className={`px-3 py-1.5 text-[12px] font-medium border rounded-[2px] transition-colors cursor-pointer ${
                          jurFilter === j
                            ? 'bg-ink text-on-ink border-ink'
                            : 'bg-surface text-secondary border-hairline-strong hover:border-ink hover:text-ink'
                        }`}
                      >
                        {j}
                      </button>
                    ))}
                  </div>
                  <div className="max-h-[520px] overflow-y-auto border border-hairline-strong rounded-[2px] bg-surface divide-y divide-hairline">
                    {filteredMatrix.map((row) => (
                      <button
                        key={row.id}
                        type="button"
                        onClick={() => setSelectedId(row.id)}
                        className={`w-full text-left px-4 py-3 flex items-center justify-between gap-4 text-[12px] transition-colors cursor-pointer ${
                          selectedRow?.id === row.id ? 'bg-mineral' : 'hover:bg-paper'
                        }`}
                      >
                        <span className="font-mono font-medium text-ink">{row.id}</span>
                        <EligibilityText state={row.state} />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5">
                  {selectedRow && (
                    <div className="border border-hairline-strong rounded-[2px] p-6 space-y-5 bg-surface">
                      <div>
                        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                          Selected Gate
                        </p>
                        <h3 className="font-serif text-[28px] text-ink mt-1">
                          {selectedRow.id}
                        </h3>
                        <div className="mt-2">
                          <EligibilityText state={selectedRow.state} />
                        </div>
                      </div>

                      <div className="space-y-1.5 text-[12px]">
                        <p className="font-medium text-ink">Documented Legal Basis</p>
                        <p className="text-secondary">{selectedRow.legalBasis}</p>
                      </div>

                      <div className="space-y-1.5 text-[12px]">
                        <p className="font-medium text-ink">Required Licences</p>
                        <p className="text-secondary">
                          {selectedRow.requiredLicences.join(' · ')}
                        </p>
                      </div>

                      <div className="space-y-1.5">
                        <label htmlFor="reviewer-note" className="block text-[12px] font-medium text-ink">
                          Reviewer Decision Note
                        </label>
                        <textarea
                          id="reviewer-note"
                          rows={2}
                          value={reviewerNote}
                          onChange={(e) => setReviewerNote(e.target.value)}
                          className="w-full p-2.5 bg-paper border border-hairline-strong rounded-[2px] text-[12px] text-ink focus:outline-none focus:border-petrol"
                        />
                      </div>

                      <div className="space-y-2">
                        <p className="text-[12px] font-medium text-ink">
                          Permitted State Transitions
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {ALLOWED_TRANSITIONS[selectedRow.state].map((next) => (
                            <button
                              key={next}
                              type="button"
                              disabled={busy}
                              onClick={() => handleTransition(selectedRow.id, next)}
                              className="px-3 py-2 text-[12px] font-medium bg-ink text-on-ink rounded-[2px] hover:bg-petrol transition-colors disabled:opacity-50 cursor-pointer"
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
              <div className="divide-y divide-hairline border border-hairline-strong rounded-[2px] bg-surface">
                {institutions.map((inst) => (
                  <div
                    key={inst.id}
                    className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 text-[12px]"
                  >
                    <div className="space-y-1">
                      <p className="text-[14px] font-medium text-ink">{inst.name}</p>
                      <p className="text-secondary">
                        {inst.type} · {inst.jurisdiction} · {inst.registrationId} ·{' '}
                        <span className="font-mono text-ink">{inst.status}</span>
                      </p>
                      <p className="text-muted">Licence: {inst.licenceReference}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(['verified', 'suspended', 'rejected'] as const).map((s) => (
                        <button
                          key={s}
                          type="button"
                          disabled={busy || inst.status === s}
                          onClick={() => handleInstitutionReview(inst.id, s)}
                          className="px-3 py-1.5 border border-hairline-strong rounded-[2px] bg-paper font-medium text-ink hover:bg-ink hover:text-on-ink disabled:opacity-40 transition-colors cursor-pointer"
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
                    className="inline-flex items-center gap-2 px-4 py-2 border border-ink rounded-[2px] bg-surface text-[12px] font-medium text-ink hover:bg-ink hover:text-on-ink transition-colors cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download Audit JSON</span>
                  </button>
                </div>
                <div className="divide-y divide-hairline border border-hairline-strong rounded-[2px] bg-surface">
                  {auditLog.map((entry) => (
                    <div key={entry.id} className="p-4 space-y-1 text-[12px]">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-mono font-semibold text-ink">
                          {entry.action}
                        </span>
                        <span className="font-mono text-muted tabular-nums">
                          {entry.timestamp}
                        </span>
                      </div>
                      <p className="text-secondary">{entry.summary}</p>
                      <p className="font-mono text-[11px] text-muted truncate">
                        Actor: {entry.actor} ({entry.actorRole}) · Hash:{' '}
                        {entry.hash.slice(0, 20)}…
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
