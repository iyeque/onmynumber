'use client';

import Link from 'next/link';
import { cn } from '@/lib/cn';
import { Menu, X, Building2, Search } from 'lucide-react';
import { useState } from 'react';

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-sm border-b border-gray-100">
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2" aria-label="OnMyNumber Home">
              <Building2 className="w-8 h-8 text-primary-800" aria-hidden="true" />
              <span className="text-h3 font-bold text-gray-900">OnMyNumber</span>
            </Link>

            <div className="hidden md:flex md:items-center md:gap-6">
              <Link
                href="/how-it-works"
                className="text-body-sm font-medium text-gray-600 hover:text-primary-800 transition-colors"
              >
                For Tenants
              </Link>
              <Link
                href="/claim"
                className="text-body-sm font-medium text-gray-600 hover:text-primary-800 transition-colors"
              >
                For Property Managers
              </Link>
            </div>
          </div>

          <div className="flex md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-800"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div id="mobile-menu" className="md:hidden py-4 border-t border-gray-100 animate-slide-down">
            <Link
              href="/how-it-works"
              className="block px-4 py-3 text-body font-medium text-gray-600 hover:bg-primary-50 hover:text-primary-800 rounded-xl transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              For Tenants
            </Link>
            <Link
              href="/claim"
              className="block px-4 py-3 text-body font-medium text-gray-600 hover:bg-primary-50 hover:text-primary-800 rounded-xl transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              For Property Managers
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
}