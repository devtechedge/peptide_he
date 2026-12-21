# Security Policy

Kallisto Molecular is a demonstration platform for institutional peptide research
cataloguing. It ships synthetic reference data only and makes no clinical claims.

## Reporting a vulnerability

Please do not open a public issue for a security problem. Email
devtechedge@gmail.com with the affected route or file, the impact you observed,
and a minimal reproduction. This is a personal project, so there is no paid
bounty and no formal SLA, but reports are read and answered.

## Threat model

### What the application does

- Serves a public molecular catalogue, comparison, provenance, and regulatory
  intelligence pages from static TypeScript data (`lib/domain/*-data.ts`).
- Issues signed session tokens for three flows: first-run administrator claim,
  administrator sign-in, and a read-only synthetic demo institution workspace.
- Gates procurement requests and eligibility transitions behind roles, a
  default-deny jurisdiction matrix, and a SHA-256 hash-chained audit log.
- Persists workflow state to a JSON file with an in-memory fallback, and reads no
  database.

### Authentication and authorisation

- Sessions are HMAC-SHA256 signed payloads (`sub`, `role`, `actorLabel`,
  `institutionId`, `exp`) stored in `kallisto_session` cookies marked
  `HttpOnly; Secure; SameSite=None; Partitioned`, or sent as a Bearer token.
- The signing secret is `KALLISTO_SESSION_SECRET` when set. Otherwise a random
  secret is generated per process, which means sessions do not survive a restart
  or a second serverless instance. Set the secret in production.
- Administrator credentials are a scrypt-hashed passcode (16-byte random salt,
  64-byte derived key, constant-time comparison) or the
  `KALLISTO_ADMIN_PASSCODE` environment override, compared in constant time.
- Roles are `public`, `researcher`, `procurement_officer`, `institution_admin`,
  `compliance_reviewer`, and `platform_admin`. API routes re-check the session and
  role server-side; the UI is not the enforcement point.
- Mutating requests are checked for same-origin `Origin`/`Host`, or the
  `X-Requested-With: KallistoMolecular` header, or a Bearer token, as CSRF
  defence. Auth attempts are rate-limited to 20 per minute per forwarded IP.

### Data

- The repository contains no personal data. Institutions, RFQs, purchase orders,
  and lots in the seed state are explicitly labelled synthetic demos
  (`isSyntheticDemo: true`).
- No uploads, no payment processing, and no outbound third-party API calls exist
  in the application code.
- `data/kallisto-store.json` is runtime state and is git-ignored. It can hold the
  scrypt hash of a locally claimed administrator passcode; it never holds the
  passcode itself.

### Injection and browser surface

- React auto-escapes all rendered text. The codebase has no
  `dangerouslySetInnerHTML`, no `eval`, and no dynamic SQL.
- Request bodies are validated with Zod schemas (length caps, email formats,
  enumerated modes) before use.
- Images are local files under `public/images`; the Next image optimizer has no
  remote patterns configured.
- Security headers (CSP, `X-Content-Type-Options`, `X-Frame-Options`,
  `Referrer-Policy`, `Permissions-Policy`, HSTS) are set in `next.config.ts`. The
  CSP allows `unsafe-inline` for scripts and styles because Next.js emits inline
  bootstrap scripts and inline style attributes; there is no user-generated HTML
  for an attacker to inject into.

## Known residual risks

These are accepted for a public demo, not hidden:

1. **First-run admin claim is open.** On a deployment with neither
   `KALLISTO_ADMIN_PASSCODE` nor a claimed passcode, the first visitor to
   `/admin` can claim administrator. The public deployment sets the environment
   passcode, so this flow is only reachable in a local or fresh instance.
2. **Demo persistence is per instance.** The JSON file store falls back to
   process memory on read-only serverless filesystems. Two instances can disagree,
   and state resets on redeploy or cold start. It is not a database and must not
   hold regulated records.
3. **The audit chain is tamper-evident, not tamper-proof.** It is an unkeyed
   SHA-256 chain: someone with write access to the store could recompute it. Its
   value is detecting accidental or careless edits, and it should be anchored to
   an external append-only log before real use.
4. **The rate limiter is in-process.** Limits reset per instance and are not a
   defence against a distributed request flood.
5. **Session cookies use `SameSite=None`** so the app also works when embedded
   cross-site. The CSRF origin check is the compensating control. A same-site
   deployment could tighten this to `Lax`.
6. **The public demo's administrator console is intentionally locked.** There is
   no published demo passcode.

## Dependency and CI posture

- Dependencies are audited with `bun audit --omit=dev`; GitHub Actions runs
  typecheck, lint, unit tests, production build, and a Playwright smoke suite on
  every push and pull request.
- Dependabot proposes weekly grouped patch/minor updates and majors are ignored
  until reviewed by hand.
