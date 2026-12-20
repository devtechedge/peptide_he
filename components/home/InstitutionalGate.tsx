import Link from 'next/link';
import { ArrowRight, FileCheck2, Scale, ShieldCheck } from 'lucide-react';
import { EditorialReveal } from '@/components/MotionPrimitives';

const PATHWAYS = [
  {
    icon: ShieldCheck,
    title: 'Institutional Verification',
    description:
      'Submit legal entity registration, research licences, and jurisdiction details for human compliance review across US, India, UK, or EU.',
    href: '/access',
    label: 'Begin verification',
  },
  {
    icon: Scale,
    title: 'Jurisdiction Matrix',
    description:
      'Review compound-level evidence tiers, salt-form notes, WADA classifications, and missing-data disclosures side by side before scoping enquiries.',
    href: '/compare',
    label: 'Compare specifications',
  },
  {
    icon: FileCheck2,
    title: 'Controlled Procurement',
    description:
      'Draft institutional Requests for Quotation with automatic server-side eligibility checks, emergency hold protection, and full audit history.',
    href: '/procurement',
    label: 'Open procurement desk',
  },
] as const;

export function InstitutionalGate() {
  return (
    <section
      data-header-surface="light"
      className="bg-paper text-primary"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-20 lg:py-28">
        <EditorialReveal className="max-w-2xl space-y-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-petrol">
            Institutional Onboarding
          </p>
          <h2 className="font-serif text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.1] tracking-[-0.02em] text-ink [text-wrap:balance]">
            Built for institutions that verify before they procure.
          </h2>
          <p className="text-[15px] leading-[1.7] text-secondary">
            Unapproved research peptides are never offered for consumer purchase. Every
            quotation workflow passes through documented, jurisdiction-specific
            eligibility gates.
          </p>
        </EditorialReveal>

        <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3 border-t border-hairline-strong pt-10">
          {PATHWAYS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <EditorialReveal
                key={item.title}
                delay={idx * 0.06}
                className="flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  <Icon className="h-5 w-5 text-petrol" strokeWidth={1.6} aria-hidden="true" />
                  <h3 className="font-serif text-[23px] leading-snug text-ink">
                    {item.title}
                  </h3>
                  <p className="text-[14px] leading-[1.68] text-secondary">
                    {item.description}
                  </p>
                </div>
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1.5 text-[13px] font-medium text-petrol hover:text-ink transition-colors group"
                >
                  <span>{item.label}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </EditorialReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
