'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Building2, ChevronLeft, Loader2, AlertCircle, CheckCircle, MapPin, Phone, MessageSquare, Share2, ExternalLink, Home, Bed, Bath, Square, Calendar, CreditCard, Users, Eye, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ImageGallery } from '@/components/ui/ImageGallery';
import { cn } from '@/lib/cn';
import { formatRent, formatDate, safeDecodeURIComponent } from '@/lib/utils';

export default function UnitDetailPage() {
  const params = useParams();
  // Next.js returns dynamic segments percent-encoded (e.g. "TOWER%203").
  const buildingNumber = safeDecodeURIComponent(params.building_number as string);
  const unitNumber = safeDecodeURIComponent(params.unit_number as string);
  const router = useRouter();
  const [unit, setUnit] = useState<any>(null);
  const [building, setBuilding] = useState<any>(null);
  const [otherUnits, setOtherUnits] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);

  useEffect(() => {
    const fetchUnit = async () => {
      try {
        const res = await fetch(`/api/buildings/${encodeURIComponent(buildingNumber)}/units/${encodeURIComponent(unitNumber)}`);
        if (!res.ok) throw new Error('Unit not found');
        const data = await res.json();
        setUnit(data.unit);
        setBuilding(data.building);
        setOtherUnits(data.otherUnits || []);
      } catch {
        setError('Unit not found');
      } finally {
        setLoading(false);
      }
    };
    fetchUnit();
  }, [buildingNumber, unitNumber]);

  const handleInquiry = () => {
    router.push(`/inquiry?building=${buildingNumber}&unit=${unitNumber}`);
  };

  const handleWhatsApp = () => {
    const phone = (building?.phone_number || '').replace(/\D/g, '');
    if (!phone) return;
    const message = `Hi, I'm interested in Unit ${unit.unit_number} at Building ${buildingNumber}. Is it still available?`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <Loader2 className="w-10 h-10 text-primary-800 animate-spin" aria-hidden="true" />
      </div>
    );
  }

  if (error || !unit) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" aria-hidden="true" />
          <h1 className="text-h2 font-bold text-gray-900 mb-2">Unit Not Found</h1>
          <Link href={`/b/${buildingNumber}`} className="inline-flex items-center gap-2 px-6 py-3 bg-primary-800 text-white rounded-xl font-semibold hover:bg-primary-700 transition-colors">
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            Back to Building
          </Link>
        </div>
      </div>
    );
  }

  const allImages = [
    ...(unit.photos || []),
    ...(unit.floor_plan_url ? [unit.floor_plan_url] : []),
  ];

  const galleryImages = allImages.length > 0 ? allImages : (building.photo_url ? [building.photo_url] : []);

  return (
    <div className="min-h-screen bg-white">
      <div className="sticky top-16 z-30 bg-white border-b border-gray-100 px-4 py-3">
        <div className="mx-auto max-w-5xl flex items-center gap-3">
          <Link href={`/b/${buildingNumber}`} className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-colors" aria-label="Back to building">
            <ChevronLeft className="w-6 h-6" aria-hidden="true" />
          </Link>
          <div className="flex-1">
            <h1 className="text-h2 font-bold text-gray-900">Unit {unit.unit_number}</h1>
            <p className="text-body text-gray-600">{unit.type} in Building {buildingNumber}</p>
          </div>
          <Button variant="ghost" size="sm" onClick={handleWhatsApp} aria-label="WhatsApp inquiry">
            <MessageSquare className="w-5 h-5" aria-hidden="true" />
          </Button>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 pb-28">
        {galleryImages.length > 0 && (
          <div className="mb-6">
            <button
              type="button"
              onClick={() => { setGalleryIndex(0); setGalleryOpen(true); }}
              className="relative block w-full overflow-hidden rounded-2xl bg-gray-100 group focus:outline-none focus:ring-2 focus:ring-primary-800 focus:ring-offset-2"
              aria-label="Open photo gallery"
            >
              <img
                src={galleryImages[0]}
                alt={`Unit ${unit.unit_number} photo`}
                className="w-full aspect-[4/3] sm:aspect-[16/9] object-cover group-hover:scale-105 transition-transform duration-300"
              />
              {galleryImages.length > 1 && (
                <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/60 text-white text-caption font-medium">
                  {galleryImages.length} photos
                </span>
              )}
            </button>

            {galleryImages.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {galleryImages.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => { setGalleryIndex(i); setGalleryOpen(true); }}
                    className="flex-shrink-0 w-20 h-16 rounded-xl overflow-hidden border-2 border-transparent hover:border-primary-300 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-800"
                    aria-label={`Open photo ${i + 1}`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-0 overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-start justify-between gap-4 mb-6">
                  <div>
                    <h2 className="text-h3 font-bold text-gray-900">Unit {unit.unit_number} — {unit.type}</h2>
                    <p className="mt-1 text-body text-gray-600">Tower: {unit.tower_name || building?.building_name} · Building {building?.building_number || buildingNumber}</p>
                  </div>
                  <Badge variant={unit.status === 'Available' ? 'success' : unit.status === 'Reserved' ? 'warning' : 'danger'} size="lg">
                    {unit.status}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6 p-4 rounded-2xl bg-gray-50">
                  <div className="text-center min-w-0">
                    <p className="text-lg sm:text-xl font-bold text-primary-800 whitespace-nowrap">{formatRent(unit.rent_yearly).yearly} / yr</p>
                  </div>
                  <div className="text-center min-w-0">
                    <p className="text-base sm:text-lg font-bold text-gray-900">{formatRent(unit.rent_yearly).monthly} / mo</p>
                  </div>
                  <div className="text-center min-w-0">
                    <p className="text-lg sm:text-xl font-bold text-gray-900">{unit.size_sqft}</p>
                    <p className="text-body-sm text-gray-500">sqft</p>
                  </div>
                  <div className="text-center min-w-0">
                    <p className="text-lg sm:text-xl font-bold text-gray-900">{unit.floor}</p>
                    <p className="text-body-sm text-gray-500">Floor</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-white border border-gray-200 min-w-0">
                    <Bed className="w-6 h-6 text-primary-800 flex-shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-caption text-gray-500">Type</p>
                      <p className="font-medium text-gray-900 break-words">{unit.type}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-white border border-gray-200 min-w-0">
                    <Square className="w-6 h-6 text-primary-800 flex-shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-caption text-gray-500">Furnishing</p>
                      <p className="text-sm font-medium text-gray-900">{unit.furnishing}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-white border border-gray-200 min-w-0">
                    <CreditCard className="w-6 h-6 text-primary-800 flex-shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-caption text-gray-500">Cheques</p>
                      <p className="font-medium text-gray-900 break-words">{unit.cheques}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-white border border-gray-200 min-w-0">
                    <Calendar className="w-6 h-6 text-primary-800 flex-shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-caption text-gray-500">Available From</p>
                      <p className="font-medium text-gray-900 break-words">{formatDate(unit.available_from)}</p>
                    </div>
                  </div>
                </div>

                {unit.description && (
                  <div className="mb-6 p-4 rounded-xl bg-gray-50">
                    <h3 className="text-body font-semibold text-gray-900 mb-2">Description</h3>
                    <p className="text-body text-gray-700 whitespace-pre-line max-h-40 overflow-y-auto">{unit.description}</p>
                  </div>
                )}

                <Card variant="outlined" padding="md" className="mb-6">
                  <h3 className="text-body font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600" aria-hidden="true" />
                    Price Transparency
                  </h3>
                  <p className="text-body text-gray-700">
                    This price is set by the building. No broker fee from OnMyNumber. No hidden price.
                  </p>
                </Card>

                <div className="flex gap-3">
                  <Button variant="primary" size="lg" className="flex-1" onClick={handleInquiry}>
                    Ask About This Unit
                    <ChevronRight className="w-5 h-5 ml-2" aria-hidden="true" />
                  </Button>
                  <Button variant="outline" size="lg" onClick={handleWhatsApp} className="flex-1">
                    <MessageSquare className="w-5 h-5 mr-2" aria-hidden="true" />
                    WhatsApp
                  </Button>
                </div>
              </CardContent>
            </Card>

            {otherUnits.length > 0 && (
              <Card className="p-0 overflow-hidden">
                <CardContent className="p-6">
                  <h2 className="text-h3 font-semibold text-gray-900 mb-4">Other units in this building</h2>
                  <div className="space-y-3" role="list" aria-label="Other units">
                    {otherUnits.slice(0, 3).map((otherUnit) => (
                      <Link
                        key={otherUnit.id}
                        href={`/b/${buildingNumber}/${otherUnit.unit_number}`}
                        className="group flex items-center gap-4 p-4 rounded-2xl bg-white border border-gray-200 hover:border-primary-300 hover:shadow-md transition-all"
                        role="listitem"
                      >
                        <div className="w-16 h-16 rounded-xl bg-gray-100 overflow-hidden flex-shrink-0">
                          {otherUnit.photos?.[0] ? (
                            <img src={otherUnit.photos[0]} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
                          ) : (
                            <Building2 className="w-8 h-8 text-gray-400 mx-auto my-2" aria-hidden="true" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0 grid grid-cols-4 gap-2">
                          <div>
                            <p className="text-caption text-gray-500">Unit</p>
                            <p className="font-semibold text-gray-900">{otherUnit.unit_number}</p>
                          </div>
                          <div>
                            <p className="text-caption text-gray-500">Type</p>
                            <p className="font-medium text-gray-900">{otherUnit.type}</p>
                          </div>
                          <div>
                            <p className="text-caption text-gray-500">Rent</p>
                            <p className="font-semibold text-primary-800">{formatRent(otherUnit.rent_yearly).yearly}</p>
                          </div>
                          <div>
                            <p className="text-caption text-gray-500">Status</p>
                            <Badge variant={otherUnit.status === 'Available' ? 'success' : 'default'} size="sm">
                              {otherUnit.status}
                            </Badge>
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            <Card padding="md">
              <h3 className="text-h3 font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Building2 className="w-6 h-6 text-primary-800" aria-hidden="true" />
                Building {buildingNumber}
              </h3>
              {building?.photo_url && (
                <img src={building.photo_url} alt={`${building.building_name} exterior`} className="w-full h-40 rounded-xl object-cover mb-4" loading="lazy" />
              )}
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-primary-800 flex-shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-caption text-gray-500">Area</p>
                    <p className="font-medium text-gray-900">{building?.area}, {building?.city}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-primary-800 flex-shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-caption text-gray-500">Building Phone</p>
                    <p className="font-medium text-gray-900">{building?.phone_number}</p>
                  </div>
                </div>
                {building?.amenities?.length > 0 && (
                  <div>
                    <p className="text-caption text-gray-500 mb-2">Amenities</p>
                    <div className="flex flex-wrap gap-1.5">
                      {building.amenities.slice(0, 6).map((a: string) => (
                        <Badge key={a} variant="info" size="sm">{a}</Badge>
                      ))}
                      {building.amenities.length > 6 && (
                        <Badge variant="default" size="sm">+{building.amenities.length - 6} more</Badge>
                      )}
                    </div>
                  </div>
                )}
              </div>
              <div className="mt-4 flex gap-2">
                <Link href={`/b/${buildingNumber}`} className="flex-1 text-center">
                  <Button variant="outline" size="sm" className="w-full">
                    View Building Page
                    <ChevronRight className="w-4 h-4 ml-1" aria-hidden="true" />
                  </Button>
                </Link>
              </div>
            </Card>

            <Card variant="outlined" padding="md">
              <h3 className="text-body font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Shield className="w-5 h-5 text-green-600" aria-hidden="true" />
                Verified Listing
              </h3>
              <p className="text-body-sm text-gray-600">
                This unit is listed directly by the building&apos;s verified Property Manager. All information is current as of {formatDate(building?.last_updated || unit.updated_at)}.
              </p>
            </Card>
          </div>
        </div>
      </div>

      <div className="sticky bottom-0 z-40 bg-white border-t border-gray-100 px-4 py-3 sm:py-4 safe-area-bottom">
        <div className="mx-auto max-w-5xl flex gap-3">
          <Button variant="outline" size="lg" className="flex-1" onClick={handleWhatsApp}>
            <MessageSquare className="w-5 h-5 mr-2" aria-hidden="true" />
            WhatsApp
          </Button>
          <Button variant="primary" size="lg" className="flex-1" onClick={handleInquiry}>
            Ask About This Unit
          </Button>
        </div>
      </div>

      {galleryOpen && (
        <ImageGallery
          images={galleryImages}
          initialIndex={galleryIndex}
          onClose={() => setGalleryOpen(false)}
        />
      )}
    </div>
  );
}

function Shield({ className, ...props }: { className?: string }) {
  return (
    <svg className={className} {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  );
}