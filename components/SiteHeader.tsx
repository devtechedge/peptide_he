'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Hexagon, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

const NAV_LINKS = [
  { href: '/catalogue', label: 'Catalogue' },
  { href: '/intelligence', label: 'Intelligence' },
  { href: '/provenance', label: 'Provenance' },
  { href: '/compare', label: 'Compare' },
  { href: '/about', label: 'About' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isDarkHero = pathname === '/';

  return (
    <>
      <header
        className={`sticky top-0 z-40 h-16 border-b transition-colors duration-200 ${
          isDarkHero
            ? 'bg-[#08101c]/95 border-[#1e3047] text-[#f5f3ee]'
            : 'bg-[#faf9f6]/95 border-[#ded9cf] text-[#161d27]'
        }`}
      >
        <div className="mx-auto flex h-full max-w-[1360px] items-center justify-between gap-8 px-6 md:px-10">
          {/* Zone 1: Wordmark + geometric emblem */}
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 font-display text-[23px] font-semibold tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0e6f75]"
          >
            <Hexagon
              aria-hidden="true"
              className={`h-[18px] w-[18px] stroke-[1.5] ${
                isDarkHero ? 'text-[#4ec3c7]' : 'text-[#0e6f75]'
              }`}
            />
            <span>Kallisto Molecular</span>
          </Link>

          {/* Zone 2: Public navigation (admin console intentionally excluded) */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-8 text-[13px] font-medium tracking-[0.01em]"
          >
            {NAV_LINKS.map((link) => {
              const active =
                pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0e6f75] ${
                    isDarkHero
                      ? active
                        ? 'text-[#faf9f6]'
                        : 'text-[#b7c4d4] hover:text-[#faf9f6]'
                      : active
                      ? 'text-[#08101c]'
                      : 'text-[#47505c] hover:text-[#08101c]'
                  }`}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="nav-active-rule"
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      className={`absolute left-0 right-0 -bottom-[2px] h-[1.5px] ${
                        isDarkHero ? 'bg-[#4ec3c7]' : 'bg-[#0e6f75]'
                      }`}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/access"
              className={`hidden md:inline-flex items-center justify-center px-4 py-2 text-xs font-medium tracking-[0.02em] whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e6f75] ${
                isDarkHero
                  ? 'bg-[#faf9f6] text-[#08101c] hover:bg-[#e8e3d9]'
                  : 'bg-[#08101c] text-[#faf9f6] hover:bg-[#19283e]'
              }`}
            >
              Institutional Access
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="md:hidden inline-flex h-12 w-12 items-center justify-center border border-current/20 transition-colors"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 top-16 z-30 border-b border-[#1e3047] bg-[#08101c] text-[#f5f3ee] md:hidden"
          >
            <nav aria-label="Mobile" className="flex flex-col px-6 py-6 gap-0.5">
              {[...NAV_LINKS, { href: '/procurement', label: 'Procurement' }].map(
                (link) => {
                  const active = pathname === link.href;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={`min-h-[48px] flex items-center text-base font-medium border-b border-[#1e3047] transition-colors ${
                        active ? 'text-[#4ec3c7]' : 'text-[#d4dce6] hover:text-white'
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                }
              )}
              <Link
                href="/access"
                onClick={() => setMobileOpen(false)}
                className="mt-5 inline-flex min-h-[48px] items-center justify-center bg-[#faf9f6] text-[#08101c] px-4 py-3 text-sm font-medium hover:bg-[#e8e3d9] transition-colors"
              >
                Institutional Access
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
