# Kallisto Molecular

An institutional peptide research atlas: primary-source molecular monographs, analytical provenance, and default-deny jurisdiction compliance for laboratory procurement.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-black?logo=vercel)](https://kallisto-molecular.vercel.app)
[![CI](https://github.com/devtechedge/peptide_he/actions/workflows/ci.yml/badge.svg)](https://github.com/devtechedge/peptide_he/actions/workflows/ci.yml)
[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

---

## Live Demo

**https://kallisto-molecular.vercel.app**

> **Status:** The public demo runs on synthetic reference data. Workflow state (institutions, RFQs, eligibility transitions, audit ledger) uses a file-backed JSON store that falls back to process memory on serverless, so changes reset on redeploy or cold start. No real orders, payments, or shipments are executed. The governance console at `/admin` is locked in the public demo.

---

## Screenshots

| Molecular atlas | Catalogue and jurisdiction register |
|------------------|-------------------------------------|
| ![Molecular atlas home](docs/screenshots/01-home.png) | ![Catalogue](docs/screenshots/02-catalogue.png) |

| Compound monograph | Identity comparison |
|---------------------|---------------------|
| ![BPC-157 monograph](docs/screenshots/03-monograph.png) | ![Compare molecules](docs/screenshots/04-compare.png) |

| Analytical provenance |
|-----------------------|
| ![Provenance centre](docs/screenshots/05-provenance.png) |

---

## Features

- 18 compound monographs with sequence, CAS registry identifiers, free-base vs salt-form mass, evidence tier, and WADA classification.
- Default-deny compound x jurisdiction matrix for the US, India, UK and EU, with staged reviewer transitions and an emergency hold.
- Identity separation warnings that stop evidence moving between TB-500 and full-length Thymosin beta-4.
- Analytical provenance centre for synthetic COA and SDS packets, with lot-level document trails.
- Institutional access onboarding, a procurement RFQ desk, and an administrator governance console.
- HMAC-signed sessions, scrypt-hashed passcodes, origin-checked mutations, and a SHA-256 hash-chained audit ledger.
- Three.js molecular sculpture gallery with a static image fallback and reduced-motion support.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 15 (App Router), React 19 |
| Language | TypeScript 5, strict |
| Styling | Tailwind CSS 4, Fraunces / Manrope / IBM Plex Mono |
| 3D and charts | Three.js, Recharts, Motion |
| Validation | Zod |
| Data | JSON file store with in-memory fallback (demo) |
| Auth | HMAC-signed session cookies, scrypt admin passcode |
| Hosting | Vercel |
| CI | GitHub Actions (typecheck, lint, unit tests, build, Playwright) |

---

## Quick Start

```bash
bun install
cp .env.example .env.local
bun run dev
```

Open `http://localhost:3000`. The app runs without environment variables; `KALLISTO_SESSION_SECRET` and `KALLISTO_ADMIN_PASSCODE` are optional and described in `.env.example`.

### Verification

```bash
bun run typecheck
bun run lint
bun run test
bun run build
bun run test:e2e   # needs Playwright Chromium
```

---

## Research Use Notice

Kallisto Molecular is a research and demonstration platform. It publishes no dosing, reconstitution, or administration guidance and makes no clinical claims. Every institution, lot, and procurement record in the demo is synthetic.

---

## License

MIT. See [LICENSE](LICENSE).
