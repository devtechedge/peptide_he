'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Menu, X } from 'lucide-react';

type HeaderSurface = 'light' | 'mineral' | 'dark' | 'petrol';

const NAV_LINKS = [
  { href: '/catalogue', label: 'Catalogue' },
  { href: '/compare', label: 'Compare' },
  { href: '/intelligence', label: 'Intelligence' },
  { href: '/provenance', label: 'Provenance' },
  { href: '/about', label: 'About' },
] as const;

const SURFACE_CLASSES: Record<
  HeaderSurface,
  {
    shell: string;
    brand: string;
    link: string;
    linkActive: string;
    cta: string;
    mobileToggle: string;
    drawer: string;
    drawerBorder: string;
  }
> = {
  light: {
    shell: 'bg-paper/90 backdrop-blur-md border-b border-hairline',
    brand: 'text-ink',
    link: 'text-secondary hover:text-ink',
    linkActive: 'text-ink border-b border-petrol',
    cta: 'bg-ink text-on-ink hover:bg-petrol',
    mobileToggle: 'text-ink border-hairline-strong',
    drawer: 'bg-paper text-ink',
    drawerBorder: 'border-hairline',
  },
  mineral: {
    shell: 'bg-mineral/92 backdrop-blur-md border-b border-hairline-strong/80',
    brand: 'text-ink',
    link: 'text-secondary hover:text-ink',
    linkActive: 'text-ink border-b border-petrol',
    cta: 'bg-ink text-on-ink hover:bg-petrol',
    mobileToggle: 'text-ink border-hairline-strong',
    drawer: 'bg-mineral text-ink',
    drawerBorder: 'border-hairline-strong/70',
  },
  dark: {
    shell: 'bg-ink/90 backdrop-blur-md border-b border-ink-line',
    brand: 'text-on-ink',
    link: 'text-on-ink-muted hover:text-on-ink',
    linkActive: 'text-on-ink border-b border-metal',
    cta: 'bg-metal text-ink hover:bg-metal-soft',
    mobileToggle: 'text-on-ink border-ink-line',
    drawer: 'bg-ink text-on-ink',
    drawerBorder: 'border-ink-line',
  },
  petrol: {
    shell: 'bg-petrol/92 backdrop-blur-md border-b border-petrol-line',
    brand: 'text-on-ink',
    link: 'text-on-ink-muted hover:text-on-ink',
    linkActive: 'text-on-ink border-b border-metal-soft',
    cta: 'bg-paper text-petrol hover:bg-mineral',
    mobileToggle: 'text-on-ink border-petrol-line',
    drawer: 'bg-petrol text-on-ink',
    drawerBorder: 'border-petrol-line',
  },
};

function isValidSurface(value: string | null): value is HeaderSurface {
  return value === 'light' || value === 'mineral' || value === 'dark' || value === 'petrol';
}

export function SiteHeader() {
  const pathname = usePathname();
  const [surface, setSurface] = useState<HeaderSurface>('light');
  const [openPathname, setOpenPathname] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);

  const mobileOpen = openPathname === pathname;

  useEffect(() => {
    const sampleSurface = () => {
      const y = window.scrollY;
      setScrolled(y > 20);

      const probeY = 48;
      const nodes = document.querySelectorAll<HTMLElement>('[data-header-surface]');
      let matched: HeaderSurface | null = null;

      for (const el of nodes) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom > probeY) {
          const val = el.getAttribute('data-header-surface');
          if (isValidSurface(val)) {
            matched = val;
            break;
          }
        }
      }

      if (!matched) {
        // Fallback to first section near top or light paper
        const first = nodes[0]?.getAttribute('data-header-surface') ?? null;
        matched = isValidSurface(first) && y < 64 ? first : 'light';
      }

      setSurface(matched);
    };

    sampleSurface();
    const raf = requestAnimationFrame(sampleSurface);
    window.addEventListener('scroll', sampleSurface, { passive: true });
    window.addEventListener('resize', sampleSurface, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', sampleSurface);
      window.removeEventListener('resize', sampleSurface);
    };
  }, [pathname]);

  const theme = SURFACE_CLASSES[surface];

  return (
    <header
      data-header-active={surface}
      className={`sticky top-0 z-50 w-full transition-colors duration-300 ${theme.shell} ${
        scrolled ? 'shadow-[0_1px_0_rgba(17,28,37,0.04)]' : ''
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
        {/* Zone 1: Brand Wordmark + Geometric Monogram */}
        <Link
          href="/"
          className={`group flex items-center gap-3 whitespace-nowrap shrink-0 transition-colors ${theme.brand}`}
        >
          <span
            aria-hidden="true"
            className="relative flex h-6 w-6 items-center justify-center rounded-full border border-current/35"
          >
            <span className="h-2.5 w-2.5 rotate-45 border border-current/80 transition-transform duration-300 group-hover:rotate-90" />
            <span className="absolute h-1 w-1 rounded-full bg-metal" />
          </span>
          <span className="flex items-baseline gap-2">
            <span className="font-serif text-[20px] leading-none tracking-[-0.02em] font-medium">
              Kallisto
            </span>
            <span className="text-[11px] font-medium uppercase tracking-[0.2em] opacity-70">
              Molecular
            </span>
          </span>
        </Link>

        {/* Zone 2: Primary Navigation (5 items max) */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7"
        >
          {NAV_LINKS.map((item) => {
            const active =
              pathname === item.href ||
              pathname.startsWith(`${item.href}/`) ||
              (item.href === '/catalogue' && pathname.startsWith('/compounds/'));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap shrink-0 py-1 text-[13px] font-medium tracking-[0.01em] transition-colors ${
                  active ? theme.linkActive : theme.link
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="hidden lg:flex items-center shrink-0">
          <Link
            href="/access"
            className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-[2px] px-4 py-2 text-[12px] font-medium tracking-[0.03em] transition-colors ${theme.cta}`}
          >
            <span>Institutional Access</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Mobile Drawer Toggle */}
        <button
          type="button"
          onClick={() => setOpenPathname((prev) => (prev === pathname ? null : pathname))}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className={`inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-[2px] border transition-colors ${theme.mobileToggle}`}
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className={`lg:hidden border-t px-5 pb-6 pt-3 sm:px-8 ${theme.drawer} ${theme.drawerBorder}`}
          >
            <div className="flex flex-col divide-y divide-current/10">
              {NAV_LINKS.map((item) => {
                const active =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`) ||
                  (item.href === '/catalogue' && pathname.startsWith('/compounds/'));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpenPathname(null)}
                    className={`py-3.5 text-[15px] font-medium tracking-[0.01em] ${
                      active ? 'opacity-100 underline underline-offset-4' : 'opacity-80'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <div className="pt-4">
                <Link
                  href="/access"
                  onClick={() => setOpenPathname(null)}
                  className={`inline-flex w-full items-center justify-center gap-2 rounded-[2px] px-4 py-3 text-[13px] font-medium tracking-[0.02em] ${theme.cta}`}
                >
                  <span>Institutional Access</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
