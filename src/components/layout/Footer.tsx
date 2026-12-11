import Link from 'next/link';
import { Building2 } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-gray-50 border-t border-gray-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2" aria-label="OnMyNumber Home">
              <Building2 className="w-8 h-8 text-primary-800" aria-hidden="true" />
              <span className="text-h3 font-bold text-gray-900">OnMyNumber</span>
            </Link>
            <p className="mt-4 text-body text-gray-600 max-w-xs">
              Type the number on the building. See only real available rentals, direct from the building.
            </p>
          </div>

          <div>
            <h3 className="text-body font-semibold text-gray-900">For Tenants</h3>
            <ul className="mt-4 space-y-2" role="list">
              <li>
                <Link href="/how-it-works" className="text-body-sm text-gray-600 hover:text-primary-800 transition-colors">
                  How it works
                </Link>
              </li>
              <li>
                <Link href="/faq" className="text-body-sm text-gray-600 hover:text-primary-800 transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-body-sm text-gray-600 hover:text-primary-800 transition-colors">
                  Privacy
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-body font-semibold text-gray-900">For Property Managers</h3>
            <ul className="mt-4 space-y-2" role="list">
              <li>
                <Link href="/claim" className="text-body-sm text-gray-600 hover:text-primary-800 transition-colors">
                  Claim Your Building
                </Link>
              </li>
              <li>
                <Link href="/admin" className="text-body-sm text-gray-600 hover:text-primary-800 transition-colors">
                  Admin Login
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="text-body-sm text-gray-600 hover:text-primary-800 transition-colors">
                  Pricing
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-200 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-body-sm text-gray-500">
            © {new Date().getFullYear()} OnMyNumber. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link href="#" className="text-body-sm text-gray-500 hover:text-primary-800 transition-colors">
              Terms
            </Link>
            <Link href="/privacy" className="text-body-sm text-gray-500 hover:text-primary-800 transition-colors">
              Privacy
            </Link>
            <Link href="#" className="text-body-sm text-gray-500 hover:text-primary-800 transition-colors">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}