import Link from 'next/link';

const ATLAS_LINKS = [
  { href: '/catalogue', label: 'Molecular Catalogue' },
  { href: '/compounds/bpc-157', label: 'BPC-157 Monograph' },
  { href: '/compounds/tb-500', label: 'TB-500 Monograph' },
  { href: '/compounds/thymosin-beta-4', label: 'Thymosin β4 Monograph' },
  { href: '/compare', label: 'Identity Comparison' },
] as const;

const INSTITUTION_LINKS = [
  { href: '/intelligence', label: 'Regulatory Intelligence' },
  { href: '/provenance', label: 'Analytical Provenance' },
  { href: '/access', label: 'Institutional Access' },
  { href: '/procurement', label: 'Procurement & Enquiries' },
  { href: '/about', label: 'About & Governance' },
] as const;

export function SiteFooter() {
  return (
    <footer
      data-header-surface="dark"
      className="bg-ink text-on-ink border-t border-ink-line"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-16 lg:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          <div className="md:col-span-5 space-y-5">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="relative flex h-7 w-7 items-center justify-center rounded-full border border-on-ink/30"
              >
                <span className="h-3 w-3 rotate-45 border border-metal-soft/85" />
                <span className="absolute h-1 w-1 rounded-full bg-metal" />
              </span>
              <div className="flex items-baseline gap-2.5">
                <span className="font-serif text-[26px] leading-none tracking-[-0.02em] text-on-ink">
                  Kallisto
                </span>
                <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-metal-soft">
                  Molecular
                </span>
              </div>
            </div>
            <p className="max-w-md text-[14px] leading-relaxed text-on-ink-muted">
              An institutional peptide research atlas providing primary-source molecular
              monographs, analytical provenance frameworks, and default-deny jurisdiction
              compliance across the United States, India, the United Kingdom, and the
              European Union.
            </p>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-metal-soft">
              Laboratory &amp; Institutional Research Use Only · No Clinical Claims
            </p>
          </div>

          <div className="md:col-span-3 space-y-4">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-on-ink-muted">
              The Atlas
            </h2>
            <ul className="space-y-2.5 text-[14px]">
              {ATLAS_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-on-ink/85 hover:text-metal-soft transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4 space-y-4">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-on-ink-muted">
              Institutional Desk
            </h2>
            <ul className="space-y-2.5 text-[14px]">
              {INSTITUTION_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-on-ink/85 hover:text-metal-soft transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-ink-line pt-7 text-[12px] text-on-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Kallisto Molecular. All rights reserved.</p>
          <p className="font-mono text-[11px] tracking-[0.06em]">
            Demo Persistence Mode · Synthetic Reference Lots Clearly Labelled
          </p>
        </div>
      </div>
    </footer>
  );
}
