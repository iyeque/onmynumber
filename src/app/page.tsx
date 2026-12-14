'use client';

export const dynamic = 'force-dynamic';

import { useState, useRef, useEffect, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Building2, Search, X, Loader2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import { normalizeSearchInput } from '@/lib/utils';

const EXAMPLE_QUERIES = ['557775798', '+971 55 777 5798', '0557775798'];

export default function HomePage() {
  const router = useRouter();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('q');
    if (q) setQuery(q);
  }, []);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = normalizeSearchInput(query);
    if (!trimmed) return;

    setIsSearching(true);
    setError(null);

    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`);
      const data = await res.json();

      if (data.results && data.results.length === 1) {
        const building = data.results[0].building;
        router.push(`/b/${building.phone_number_normalized || building.building_number}`);
      } else if (data.results && data.results.length > 1) {
        router.push(`/search?q=${encodeURIComponent(trimmed)}`);
      } else {
        setError('No building found with that phone number.');
      }
    } catch {
      setError('Search failed. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  const clearQuery = () => {
    setQuery('');
    setError(null);
    inputRef.current?.focus();
  };

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1 flex items-center justify-center px-4 py-12 sm:py-20">
        <div className="w-full max-w-2xl animate-fade-in">
          <div className="text-center mb-10">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Building2 className="w-12 h-12 text-primary-800" aria-hidden="true" />
              <span className="text-display font-bold text-gray-900">OnMyNumber</span>
            </div>
            <p className="text-h3 text-gray-600 font-medium">Type the number on the building.</p>
          </div>

          <form onSubmit={handleSearch} className="space-y-4" noValidate>
            <div className="relative">
              <label htmlFor="search" className="sr-only">
                Search for building
              </label>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400" aria-hidden="true" />
                <input
                  ref={inputRef}
                  id="search"
                  type="search"
                  autoComplete="off"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    if (error) setError(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') clearQuery();
                  }}
                  placeholder="Enter the building phone number..."
                  className="w-full px-12 py-5 pl-14 text-body-lg border-2 border-gray-200 rounded-2xl bg-white focus:border-primary-800 focus:ring-2 focus:ring-primary-800/20 focus:outline-none transition-all"
                  aria-describedby={error ? 'search-error' : 'search-hint'}
                  disabled={isSearching}
                />
                {query && (
                  <button
                    type="button"
                    onClick={clearQuery}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-800"
                    aria-label="Clear search"
                  >
                    <X className="w-5 h-5" aria-hidden="true" />
                  </button>
                )}
              </div>
              {error && (
                <p id="search-error" className="mt-2 text-body-sm text-red-600 flex items-center gap-1.5" role="alert">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                  {error}
                </p>
              )}
              <p id="search-hint" className="mt-2 text-body-sm text-gray-500">
                Example: {EXAMPLE_QUERIES.map((q, i) => <span key={q} className={cn('px-2 py-0.5 rounded bg-primary-50 text-primary-800 font-mono text-caption', i > 0 && 'ml-1')}>{q}</span>)}
              </p>
            </div>

            <Button
              type="submit"
              size="xl"
              className="w-full"
              loading={isSearching}
              disabled={!query.trim() || isSearching}
            >
              <Search className="w-5 h-5 mr-2" aria-hidden="true" />
              Search
            </Button>
          </form>

          {error && (
            <div className="mt-8 animate-slide-down p-4 rounded-xl bg-amber-50 border border-amber-200" role="alert">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-medium text-amber-800">No building found with that phone number.</p>
                  <p className="mt-1 text-body-sm text-amber-700">
                    If you don&apos;t see it here, it probably isn&apos;t on OnMyNumber yet. It doesn&apos;t exist in our system.
                  </p>
                  <div className="mt-3 flex flex-col sm:flex-row gap-2">
                    <Link
                      href="/claim"
                      className="inline-flex items-center justify-center gap-2 px-4 py-2 text-body-sm font-semibold rounded-xl border-2 border-primary-800 text-primary-800 hover:bg-primary-50 transition-colors"
                    >
                      Claim Your Building
                    </Link>
                    <Link
                      href={`/claim?building=${encodeURIComponent(query)}`}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2 text-body-sm font-semibold rounded-xl bg-primary-800 text-white hover:bg-primary-700 transition-colors"
                    >
                      Suggest This Building
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="px-4 py-8 border-t border-gray-100 bg-gray-50">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-body-sm font-medium text-gray-700 mb-3">For Property Managers</p>
          <Link
            href="/claim"
            className="inline-flex items-center gap-2 text-body font-semibold text-primary-800 hover:text-primary-700 transition-colors"
          >
            Claim Your Building
            <Building2 className="w-5 h-5" aria-hidden="true" />
          </Link>
          <p className="mt-2 text-body-sm text-gray-500">
            Add your building, manage units, receive qualified leads on WhatsApp.
          </p>
        </div>
      </div>
    </div>
  );
}