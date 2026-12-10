'use client';

export const dynamic = 'force-dynamic';

import { useState, useRef, useEffect, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Building2, MapPin, Search, X, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { cn } from '@/lib/cn';
import { normalizeSearchInput } from '@/lib/utils';

const EXAMPLE_QUERIES = ['B12', '12345', '02-555-1234'];

export default function HomePage() {
  const router = useRouter();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('q');
    if (q) setQuery(q);
  }, []);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showLocationResults, setShowLocationResults] = useState(false);
  const [nearbyBuildings, setNearbyBuildings] = useState<Array<{ building: any; distance: number }>>([]);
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
        router.push(`/b/${building.building_number}`);
      } else if (data.results && data.results.length > 1) {
        router.push(`/search?q=${encodeURIComponent(trimmed)}`);
      } else {
        setError('No buildings found. Try the building number, Makani, or phone number.');
        setShowLocationResults(true);
      }
    } catch {
      setError('Search failed. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleGeolocation = async () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }

    setIsSearching(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        try {
          const res = await fetch(`/api/nearby?lat=${latitude}&lng=${longitude}&radius=150`);
          const data = await res.json();

          if (data.buildings && data.buildings.length === 1) {
            router.push(`/b/${data.buildings[0].building.building_number}`);
          } else if (data.buildings && data.buildings.length > 1) {
            setNearbyBuildings(data.buildings);
            setShowLocationResults(true);
          } else {
            const res2 = await fetch(`/api/nearby?lat=${latitude}&lng=${longitude}&radius=2000`);
            const data2 = await res2.json();
            if (data2.buildings && data2.buildings.length > 0) {
              setNearbyBuildings(data2.buildings.slice(0, 3));
            }
            setError('No verified building found within 150m. Try typing the number on the building.');
            setShowLocationResults(true);
          }
        } catch {
          setError('Location search failed. Please try again.');
        } finally {
          setIsSearching(false);
        }
      },
      (err) => {
        setIsSearching(false);
        if (err.code === err.PERMISSION_DENIED) {
          setError('Location permission denied. Please enable location access or type the building number.');
        } else {
          setError('Unable to get your location. Please try again or type the building number.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const clearQuery = () => {
    setQuery('');
    setError(null);
    setShowLocationResults(false);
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
                  placeholder="Enter Building Number, Makani, or Phone Number..."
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
              <Button
                type="button"
                onClick={handleGeolocation}
                variant="outline"
                size="xl"
                className="w-full"
                loading={isSearching}
                disabled={isSearching}
              >
                <MapPin className="w-5 h-5 mr-2" aria-hidden="true" />
                Use My Location
              </Button>
            </div>
          </form>

          {showLocationResults && !error && nearbyBuildings.length > 0 && (
            <div className="mt-8 animate-slide-down" role="region" aria-label="Nearby buildings">
              <h3 className="text-body font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary-800" aria-hidden="true" />
                Nearby Verified Buildings
              </h3>
              <div className="space-y-2">
                {nearbyBuildings.map(({ building, distance }) => (
                  <Link
                    key={building.id}
                    href={`/b/${building.building_number}`}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white border border-gray-200 hover:border-primary-300 hover:shadow-md transition-all"
                  >
                    <div className="w-14 h-14 rounded-xl bg-gray-100 overflow-hidden flex-shrink-0">
                      {building.photo_url ? (
                        <img src={building.photo_url} alt="" className="w-full h-full object-cover" loading="lazy" />
                      ) : (
                        <Building2 className="w-8 h-8 text-gray-400 mx-auto my-3" aria-hidden="true" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 truncate">{building.building_number} — {building.building_name}</p>
                      <p className="text-body-sm text-gray-500">{building.area}, {building.city}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-body-sm font-medium text-primary-800">{building.available_count} Units Available</p>
                      <p className="text-caption text-gray-500">{Math.round(distance)}m away</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {showLocationResults && !error && nearbyBuildings.length === 0 && error && (
            <div className="mt-8 animate-slide-down p-4 rounded-xl bg-amber-50 border border-amber-200" role="alert">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-medium text-amber-800">Building not found</p>
                  <p className="mt-1 text-body-sm text-amber-700">
                    This building is not on OnMyNumber yet. It doesn&apos;t exist in our system.
                  </p>
                  <div className="mt-3 flex flex-col sm:flex-row gap-2">
                    <Link
                      href="/claim"
                      className="inline-flex items-center justify-center gap-2 px-4 py-2 text-body-sm font-semibold rounded-xl border-2 border-primary-800 text-primary-800 hover:bg-primary-50 transition-colors"
                    >
                      Notify Me When Added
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
            href="/admin"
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