'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Building2, MapPin, Loader2, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/cn';
import { formatRent } from '@/lib/utils';

interface SearchResult {
  building: any;
  available_count: number;
}

export default function SearchResultsPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setQuery(new URLSearchParams(window.location.search).get('q') || '');
  }, []);

  useEffect(() => {
    const fetchResults = async () => {
      if (!query) {
        setResults([]);
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        if (data.results) {
          setResults(data.results);
        } else {
          setResults([]);
        }
      } catch {
        setError('Failed to load results');
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [query]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-primary-800 animate-spin mx-auto mb-4" aria-hidden="true" />
          <p className="text-body text-gray-600">Searching...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-body text-gray-600 hover:text-primary-800 transition-colors mb-4"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to search
          </Link>
          <h1 className="text-h2 font-bold text-gray-900">Results for &ldquo;{query}&rdquo;</h1>
          <p className="mt-1 text-body text-gray-500">{results.length} building{results.length !== 1 ? 's' : ''} found</p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700" role="alert">
            {error}
          </div>
        )}

        {results.length === 0 ? (
          <div className="text-center py-16 animate-fade-in">
            <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" aria-hidden="true" />
            <h2 className="text-h3 font-semibold text-gray-900 mb-2">No buildings found</h2>
            <p className="text-body text-gray-600 mb-6 max-w-md mx-auto">
              This building is not on OnMyNumber yet. It doesn&apos;t exist in our system.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                            href="/claim"
                            className="inline-flex items-center justify-center px-6 py-3 rounded-xl border-2 border-primary-800 text-primary-800 font-semibold hover:bg-primary-50 transition-colors"
                          >
                            Notify Me When Added
                          </Link>
                          <Link
                            href={`/claim?building=${encodeURIComponent(query)}`}
                            className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-primary-800 text-white font-semibold hover:bg-primary-700 transition-colors"
                          >
                            Suggest This Building
                          </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-3" role="list" aria-label="Search results">
            {results.map(({ building, available_count }) => (
              <Link
                key={building.id}
                href={`/b/${building.phone_number_normalized || building.building_number}`}
                className="group flex items-center gap-4 p-4 rounded-2xl bg-white border border-gray-200 hover:border-primary-300 hover:shadow-lg transition-all"
                role="listitem"
              >
                <div className="w-20 h-20 rounded-xl bg-gray-100 overflow-hidden flex-shrink-0">
                  {building.photo_url ? (
                    <img src={building.photo_url} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
                  ) : (
                    <Building2 className="w-10 h-10 text-gray-400 mx-auto my-4" aria-hidden="true" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-h4 font-bold text-gray-900">{building.building_number}</span>
                    {building.is_verified && (
                      <span className="px-2 py-0.5 rounded-full bg-green-50 text-green-700 text-caption font-medium flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" aria-hidden="true" />
                        Verified
                      </span>
                    )}
                  </div>
                  <p className="text-body text-gray-600 truncate">{building.building_name}</p>
                  <p className="text-body-sm text-gray-500 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
                    {building.area}, {building.city}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-body font-semibold text-primary-800">{available_count} Available</p>
                  <p className="text-body-sm text-gray-500">Tap to view</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}