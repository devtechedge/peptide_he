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
  { href: '/admin', label: 'Compliance' },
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
            ? 'bg-[#06080d]/95 border-[#1b2434] text-white'
            : 'bg-white/95 border-[#e1e6ed] text-[#0d131d]'
        }`}
      >
        <div className="mx-auto flex h-full max-w-[1360px] items-center justify-between gap-8 px-6 md:px-10">
          {/* Zone 1: Single-element brand wordmark */}
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 font-display text-2xl font-semibold tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0ea5b7]"
          >
            <Hexagon
              aria-hidden="true"
              className={`h-5 w-5 stroke-[1.5] ${
                isDarkHero ? 'text-[#22d3ee]' : 'text-[#0ea5b7]'
              }`}
            />
            <span>Kallisto Molecular</span>
          </Link>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_LINKS.map((link) => {
              const active =
                pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0ea5b7] ${
                    isDarkHero
                      ? active
                        ? 'text-white'
                        : 'text-slate-300 hover:text-white'
                      : active
                      ? 'text-[#06080d]'
                      : 'text-slate-600 hover:text-[#06080d]'
                  }`}
                >
                  {link.label}
                  {active && (
                    <span
                      className={`absolute left-0 right-0 -bottom-[2px] h-px ${
                        isDarkHero ? 'bg-[#22d3ee]' : 'bg-[#0ea5b7]'
                      }`}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/access"
              className={`hidden md:inline-flex items-center justify-center px-4 py-2 text-xs font-medium tracking-wide whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0ea5b7] ${
                isDarkHero
                  ? 'bg-white text-[#06080d] hover:bg-slate-200'
                  : 'bg-[#06080d] text-white hover:bg-[#1b2434]'
              }`}
            >
              Institutional Access
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="md:hidden inline-flex h-12 w-12 items-center justify-center border border-current/15 transition-colors"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 top-16 z-30 border-b border-[#1b2434] bg-[#06080d] text-white md:hidden"
          >
            <nav aria-label="Mobile" className="flex flex-col px-6 py-6 gap-1">
              {[...NAV_LINKS, { href: '/procurement', label: 'Procurement' }].map(
                (link) => {
                  const active = pathname === link.href;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={`py-3.5 text-base font-medium border-b border-[#1b2434] transition-colors ${
                        active ? 'text-[#22d3ee]' : 'text-slate-200 hover:text-white'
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
                className="mt-4 inline-flex items-center justify-center bg-white text-[#06080d] px-4 py-3 text-sm font-medium"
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
