'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Building2, MapPin, Phone, CheckCircle, Share2, ChevronLeft, ChevronDown, Loader2, AlertCircle, Clock, Wifi, Car, Dumbbell, Waves, PawPrint, ParkingSquare, MapPin as MapPinIcon, ExternalLink, MessageSquare, Phone as PhoneIcon } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ImageGallery } from '@/components/ui/ImageGallery';
import { UnitCard } from '@/components/buildings/UnitCard';
import { cn } from '@/lib/cn';
import { safeDecodeURIComponent, normalizePhone, timeAgo } from '@/lib/utils';

const AMENITY_ICONS: Record<string, any> = {
  Pool: Waves,
  Gym: Dumbbell,
  Parking: Car,
  'Pet Friendly': PawPrint,
  'WiFi': Wifi,
  '24/7 Security': AlertCircle,
  Elevator: Building2,
  'Concierge': MapPinIcon,
};

export default function BuildingPage() {
  const params = useParams();
  const router = useRouter();
  // Next.js returns the dynamic segment percent-encoded (e.g. "TOWER%203").
  const buildingNumber = safeDecodeURIComponent(params.building_number as string);
  const [building, setBuilding] = useState<any>(null);
  const [units, setUnits] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showQR, setShowQR] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);

  useEffect(() => {
    const fetchBuilding = async () => {
      try {
        const res = await fetch(`/api/buildings/${encodeURIComponent(buildingNumber)}`);
        if (!res.ok) throw new Error('Building not found');
        const data = await res.json();
        setBuilding(data.building);
        setUnits(data.units || []);
      } catch (err) {
        setError('Building not found');
      } finally {
        setLoading(false);
      }
    };
    fetchBuilding();
  }, [buildingNumber]);

  useEffect(() => {
    if (!building) return;
    const slug = building.phone_number_normalized || building.building_number;
    const paramPhone = normalizePhone(buildingNumber);
    if (/^\d+$/.test(slug) && paramPhone && paramPhone !== slug) {
      router.replace(`/b/${slug}`);
    }
  }, [building, buildingNumber, router]);

  const availableUnits = units.filter((u) => u.status === 'Available');
  const occupiedUnits = units.filter((u) => u.status !== 'Available');

  const towerMap = new Map<string, any[]>();
  availableUnits.forEach((unit) => {
    const tower = unit.tower_name || building?.building_name || 'Tower';
    if (!towerMap.has(tower)) towerMap.set(tower, []);
    towerMap.get(tower)!.push(unit);
  });
  const towers = Array.from(towerMap.entries()).sort(([a], [b]) => a.localeCompare(b));

  const handleWhatsApp = (unit?: any) => {
    const phone = (building?.phone_number || '').replace(/\D/g, '');
    if (!phone) return;
    const unitText = unit ? ` Unit ${unit.unit_number}` : '';
    const message = `Hi, I'm interested in ${building.building_name}${unitText}, managed by ${building.pm_company}. Is anything available?`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  };

  const handleCall = () => {
    if (building?.phone_number) {
      window.location.href = `tel:${building.phone_number}`;
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: `${building.pm_company} — ${building.building_name}`, url });
      } catch {}
    } else {
      navigator.clipboard.writeText(url);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <Loader2 className="w-10 h-10 text-primary-800 animate-spin" aria-hidden="true" />
      </div>
    );
  }

  if (error || !building) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" aria-hidden="true" />
          <h1 className="text-h2 font-bold text-gray-900 mb-2">Building Not Found</h1>
          <p className="text-body text-gray-600 mb-6">This building is not on OnMyNumber yet.</p>
          <Link href="/" className="inline-flex items-center gap-2 px-6 py-3 bg-primary-800 text-white rounded-xl font-semibold hover:bg-primary-700 transition-colors">
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            Back to Search
          </Link>
        </div>
      </div>
    );
  }

  const allImages = [building.photo_url, ...(building.photos || [])].filter(Boolean);

  return (
    <div className="min-h-screen bg-white">
      <div className="sticky top-16 z-30 bg-white border-b border-gray-100 px-4 py-3">
        <div className="mx-auto max-w-5xl flex items-center gap-3">
          <Link href="/" className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-colors" aria-label="Back to search">
            <ChevronLeft className="w-6 h-6" aria-hidden="true" />
          </Link>
          <div className="flex-1">
            <h1 className="text-h2 font-bold text-gray-900">{building.pm_company}</h1>
            <p className="text-body-sm text-gray-500">{building.building_name} · {building.area}, {building.city}</p>
          </div>
          <Button variant="ghost" size="sm" onClick={handleShare} aria-label="Share building">
            <Share2 className="w-5 h-5" aria-hidden="true" />
          </Button>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 pb-28">
        {building.photo_url && (
          <div className="relative mb-6 rounded-2xl overflow-hidden" onClick={() => { setGalleryIndex(0); setGalleryOpen(true); }}>
            <img
              src={building.photo_url}
              alt={`${building.building_name} building exterior`}
              className="w-full h-64 sm:h-80 object-cover"
              loading="eager"
            />
            {building.is_verified && (
              <div className="absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1.5 bg-white/95 rounded-full shadow-lg backdrop-blur-sm">
                <CheckCircle className="w-4 h-4 text-green-600" aria-hidden="true" />
                <span className="text-body-sm font-medium text-gray-900">Verified Building</span>
              </div>
            )}
            {allImages.length > 1 && (
              <span className="absolute bottom-4 right-4 px-3 py-1.5 rounded-full bg-black/60 text-white text-caption font-medium">
                {allImages.length} photos
              </span>
            )}
          </div>
        )}

        {building.photos?.length > 0 && (
          <div className="mb-6">
            <h2 className="text-h3 font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Building2 className="w-6 h-6 text-primary-800" aria-hidden="true" />
              Amenities & Public Areas
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {building.photos.map((img: string, i: number) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => { setGalleryIndex(i + (building.photo_url ? 1 : 0)); setGalleryOpen(true); }}
                  className="relative aspect-[4/3] overflow-hidden rounded-xl bg-gray-100 group focus:outline-none focus:ring-2 focus:ring-primary-800 focus:ring-offset-2"
                  aria-label={`Open amenity photo ${i + 1}`}
                >
                  <img
                    src={img}
                    alt=""
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
          </div>
        )}

        <Card className="mb-6" padding="md">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
            <div>
              <p className="text-caption font-medium text-primary-800">Claimed listing</p>
              <p className="text-h3 font-bold text-gray-900">{building.building_name}</p>
              <p className="text-body-sm text-gray-500">{building.pm_company} · {building.pm_name} · {building.phone_number}</p>
            </div>
            {building.is_verified && (
              <Badge variant="success" size="lg" className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4" aria-hidden="true" />
                Verified business — Managed by {building.pm_company}
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center sm:text-left">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50">
              <MapPin className="w-6 h-6 text-primary-800 flex-shrink-0" aria-hidden="true" />
              <div>
                <p className="text-caption text-gray-500">Area</p>
                <p className="font-medium text-gray-900">{building.area}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50">
              <MapPinIcon className="w-6 h-6 text-primary-800 flex-shrink-0" aria-hidden="true" />
              <div>
                <p className="text-caption text-gray-500">Makani</p>
                <p className="font-medium text-gray-900 font-mono">{building.makani_number}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50">
              <Phone className="w-6 h-6 text-primary-800 flex-shrink-0" aria-hidden="true" />
              <div>
                <p className="text-caption text-gray-500">Building Phone</p>
                <p className="font-medium text-gray-900">{building.phone_number}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50">
              <Clock className="w-6 h-6 text-primary-800 flex-shrink-0" aria-hidden="true" />
              <div>
                <p className="text-caption text-gray-500">Last Updated</p>
                <p className="font-medium text-gray-900">{timeAgo(building.last_updated)} by PM</p>
              </div>
            </div>
          </div>
        </Card>

        <div className="mb-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="text-h3 font-semibold text-gray-900 flex items-center gap-2">
              <Building2 className="w-6 h-6 text-primary-800" aria-hidden="true" />
              {availableUnits.length > 0 ? `${availableUnits.length} Apartment${availableUnits.length !== 1 ? 's' : ''} Available Now` : 'Fully Occupied — Join Waitlist'}
            </h2>
            {towers.length > 1 && <Badge variant="info">{towers.length} towers</Badge>}
          </div>

          {availableUnits.length > 0 ? (
            towers.map(([tower, towerUnits]) => (
              <section key={tower} className="mb-6 last:mb-0">
                <h3 className="text-h4 font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  {tower}
                  <span className="text-body-sm text-gray-500 font-normal">· {towerUnits.length} unit{towerUnits.length !== 1 ? 's' : ''}</span>
                </h3>
                <div className="space-y-3" role="list" aria-label={`Available units in ${tower}`}>
                  {towerUnits.map((unit) => (
                    <UnitCard key={unit.id} unit={unit} buildingNumber={building.phone_number_normalized || building.building_number} towerName={tower} />
                  ))}
                </div>
              </section>
            ))
          ) : (
            <Card variant="outlined" padding="lg" className="text-center">
              <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" aria-hidden="true" />
              <h3 className="text-h3 font-semibold text-gray-900 mb-2">No Units Available</h3>
              <p className="text-body text-gray-600 mb-6">This building is currently fully occupied.</p>
              <Button variant="primary" size="lg" onClick={() => router.push(`/inquiry?building=${building.phone_number_normalized || building.building_number}&waitlist=true`)}>
                Join Waitlist
              </Button>
            </Card>
          )}
        </div>

        {(building.amenities?.length || building.building_rules) && (
          <Card className="mb-6" padding="md">
            <h2 className="text-h3 font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <MapPinIcon className="w-6 h-6 text-primary-800" aria-hidden="true" />
              Amenities & Rules
            </h2>
            {building.amenities?.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4" role="list" aria-label="Building amenities">
                {building.amenities.map((amenity: string) => {
                  const Icon = AMENITY_ICONS[amenity] || CheckCircle;
                  return (
                    <Badge key={amenity} variant="info" className="flex items-center gap-1.5">
                      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                      {amenity}
                    </Badge>
                  );
                })}
              </div>
            )}
            {building.building_rules && (
              <details className="group">
                <summary className="flex items-center gap-2 cursor-pointer text-body font-medium text-gray-700 hover:text-primary-800">
                  Building Rules
                  <ChevronDown className="w-5 h-5 text-gray-400 transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <p className="mt-3 text-body text-gray-600">{building.building_rules}</p>
              </details>
            )}
          </Card>
        )}

        {building.lat && building.lng && (
          <Card className="mb-6" padding="md">
            <h2 className="text-h3 font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <MapPinIcon className="w-6 h-6 text-primary-800" aria-hidden="true" />
              Location
            </h2>
            <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-gray-100">
              <iframe
                src={`https://maps.google.com/maps?q=${building.lat},${building.lng}&z=16&output=embed`}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title={`Map location of ${building.building_name}`}
              />
            </div>
            <div className="mt-3 flex gap-3">
              <Button variant="outline" size="sm" onClick={() => window.open(`https://maps.google.com/?q=${building.lat},${building.lng}`, '_blank')}>
                <ExternalLink className="w-4 h-4 mr-1.5" aria-hidden="true" />
                Get Directions
              </Button>
              <Button variant="primary" size="sm" onClick={handleCall}>
                <PhoneIcon className="w-4 h-4 mr-1.5" aria-hidden="true" />
                Call Business
              </Button>
              <Button variant="primary" size="sm" onClick={handleWhatsApp}>
                <MessageSquare className="w-4 h-4 mr-1.5" aria-hidden="true" />
                WhatsApp Business
              </Button>
            </div>
          </Card>
        )}

        {building.qr_code_url && (
          <Card className="mb-6" padding="md">
            <h2 className="text-h3 font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Building2 className="w-6 h-6 text-primary-800" aria-hidden="true" />
              Share This Listing
            </h2>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="w-48 h-48 sm:w-56 sm:h-56 rounded-xl bg-white p-4 border border-gray-200 flex-shrink-0">
                <img src={building.qr_code_url} alt={`QR code for Building ${building.building_number}`} className="w-full h-full object-contain" />
              </div>
              <div className="flex-1 text-center sm:text-left">
                <p className="text-body-sm text-gray-600 mb-2">Scan to share or save this listing</p>
                <p className="font-mono text-body text-gray-900 break-all mb-3">onmynumber.com/b/{building.phone_number_normalized || building.building_number}</p>
                <div className="flex gap-2 justify-center sm:justify-start">
                  <Button variant="outline" size="sm" onClick={handleShare}>
                    <Share2 className="w-4 h-4 mr-1.5" aria-hidden="true" />
                    Copy Link
                  </Button>
                  <Button variant="primary" size="sm" onClick={() => setShowQR(true)}>
                    View Fullscreen
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>

      <div className="sticky bottom-0 z-40 bg-white border-t border-gray-100 px-4 py-3 sm:py-4 safe-area-bottom">
        <div className="mx-auto max-w-5xl flex gap-3">
          <Button variant="outline" size="lg" className="flex-1" onClick={handleCall}>
            <PhoneIcon className="w-5 h-5 mr-2" aria-hidden="true" />
            Call Business
          </Button>
          <Button variant="primary" size="lg" className="flex-1" onClick={() => handleWhatsApp()}>
            <MessageSquare className="w-5 h-5 mr-2" aria-hidden="true" />
            WhatsApp Business
          </Button>
        </div>
      </div>

      {galleryOpen && (
        <ImageGallery
          images={allImages}
          initialIndex={galleryIndex}
          onClose={() => setGalleryOpen(false)}
        />
      )}

      {showQR && building.qr_code_url && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4" onClick={() => setShowQR(false)} role="dialog" aria-modal="true" aria-label="QR code fullscreen">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full text-center" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-h3 font-bold text-gray-900 mb-2">{building.pm_company}</h3>
            <p className="text-body text-gray-600 mb-4">{building.building_name} · {building.phone_number}</p>
            <img src={building.qr_code_url} alt={`QR code for Building ${building.building_number}`} className="w-64 h-64 mx-auto mb-4" />
            <p className="font-mono text-body-sm text-gray-500 break-all">onmynumber.com/b/{building.phone_number_normalized || building.building_number}</p>
            <Button variant="outline" className="w-full mt-4" onClick={() => setShowQR(false)}>
              Close
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}