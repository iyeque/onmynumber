'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Building2, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatDate, formatRent } from '@/lib/utils';

interface UnitCardProps {
  unit: {
    id: string;
    unit_number: string;
    type: string;
    rent_yearly: number;
    available_from: string;
    cheques: string;
    size_sqft: number;
    floor: number;
    furnishing: string;
    photos?: string[] | null;
    tower_name?: string | null;
  };
  buildingNumber: string;
  towerName?: string;
}

export function UnitCard({ unit, buildingNumber, towerName }: UnitCardProps) {
  const photos = (unit.photos ?? []).filter(Boolean);
  const count = photos.length;
  const [index, setIndex] = useState(0);

  const go = (delta: number) => {
    if (count === 0) return;
    setIndex((prev) => (prev + delta + count) % count);
  };

  return (
    <div
      role="listitem"
      className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-2xl bg-white border border-gray-200 hover:border-primary-300 hover:shadow-md transition-all"
    >
      <div className="relative w-full sm:w-24 h-40 sm:h-24 rounded-xl bg-gray-100 overflow-hidden flex-shrink-0">
        {count > 0 ? (
          <>
            <img
              src={photos[index]}
              alt={`Unit ${unit.unit_number} photo ${index + 1} of ${count}`}
              className="w-full h-full object-cover"
              loading="lazy"
            />
            {count > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous photo"
                  className="absolute left-1 top-1/2 -translate-y-1/2 bg-white/90 text-gray-900 rounded-full p-1 shadow-md hover:bg-white"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next photo"
                  className="absolute right-1 top-1/2 -translate-y-1/2 bg-white/90 text-gray-900 rounded-full p-1 shadow-md hover:bg-white"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </>
            )}
          </>
        ) : (
          <Building2 className="w-10 h-10 text-gray-400 mx-auto my-4" aria-hidden="true" />
        )}
      </div>

      <div className="flex-1 min-w-0 w-full">
        {towerName || unit.tower_name ? (
          <div className="mb-2 flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-primary-800" aria-hidden="true" />
            <span className="text-caption font-medium text-primary-800 truncate">
              Tower: {towerName || unit.tower_name}
            </span>
          </div>
        ) : null}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div>
          <p className="text-caption text-gray-500">Unit</p>
          <p className="font-semibold text-gray-900">{unit.unit_number}</p>
        </div>
        <div>
          <p className="text-caption text-gray-500">Type</p>
          <p className="font-medium text-gray-900">{unit.type}</p>
        </div>
        <div>
          <p className="text-caption text-gray-500">Rent</p>
          <p className="text-xs font-semibold text-primary-800 whitespace-nowrap">{formatRent(unit.rent_yearly).yearly} / yr</p>
        </div>
        <div>
          <p className="text-caption text-gray-500">Available</p>
          <p className="font-medium text-gray-900">{formatDate(unit.available_from)}</p>
        </div>
        <div className="sm:col-span-2">
          <p className="text-caption text-gray-500">Cheques / Size</p>
          <p className="font-medium text-gray-900">{unit.cheques} cheques · {unit.size_sqft} sqft</p>
        </div>
        <div className="sm:col-span-2">
          <p className="text-caption text-gray-500">Floor / Furnishing</p>
          <p className="text-xs font-medium text-gray-900">{unit.furnishing} · Fl {unit.floor}</p>
        </div>
        </div>
      </div>

      <Link
        href={`/b/${buildingNumber}/${unit.unit_number}`}
        className="inline-flex items-center justify-center gap-1 sm:flex-shrink-0 self-start sm:self-auto rounded-xl border border-gray-200 px-3 py-2 text-sm font-medium text-gray-900 hover:border-primary-300 hover:text-primary-800 transition-colors"
      >
        View Details
        <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </Link>
    </div>
  );
}