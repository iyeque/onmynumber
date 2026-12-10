'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Building2, Loader2, AlertCircle, CheckCircle, Mail, LogOut, Edit, Plus, Trash2, Eye, Phone, MessageSquare, Calendar, Users, Building2 as BuildingIcon, Key, Save, X, Home } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ChipGroup } from '@/components/ui/Chip';
import { formatRent, formatDate } from '@/lib/utils';
import { cn } from '@/lib/cn';

const CHEQUES_OPTIONS = [
  { value: '1', label: '1' },
  { value: '2', label: '2' },
  { value: '4', label: '4' },
  { value: '12', label: '12' },
];

const FURNISHING_OPTIONS = [
  { value: 'Unfurnished', label: 'Unfurnished' },
  { value: 'Furnished', label: 'Furnished' },
];

const UNIT_TYPES = ['Studio', '1 Bed', '2 Bed', '3 Bed', '4 Bed', 'Villa', 'Townhouse', 'Penthouse'];

const STATUS_OPTIONS = [
  { value: 'Available', label: 'Available' },
  { value: 'Reserved', label: 'Reserved' },
  { value: 'Occupied', label: 'Occupied' },
];

export default function AdminPage() {
  const router = useRouter();
  const [authenticated, setAuthenticated] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<'buildings' | 'units' | 'leads' | 'profile'>('buildings');

  const [buildings, setBuildings] = useState<any[]>([]);
  const [selectedBuilding, setSelectedBuilding] = useState<any>(null);
  const [units, setUnits] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [editingUnit, setEditingUnit] = useState<any | null>(null);
  const [showUnitForm, setShowUnitForm] = useState(false);

  const [authEmail, setAuthEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');

  const [buildingForm, setBuildingForm] = useState({
    building_number: '',
    building_name: '',
    makani_number: '',
    phone_number: '',
    area: '',
    city: '',
    lat: '',
    lng: '',
    pm_name: '',
    pm_company: '',
    amenities: '',
    building_rules: '',
  });

  const [unitForm, setUnitForm] = useState({
    building_id: '',
    unit_number: '',
    type: '1 Bed',
    rent_yearly: '',
    available_from: '',
    cheques: '1',
    furnishing: 'Unfurnished',
    size_sqft: '',
    floor: '',
    photos: '',
    floor_plan_url: '',
    status: 'Available',
    description: '',
  });

  useEffect(() => {
    const session = localStorage.getItem('onmynumber_admin');
    if (session) {
      try {
        const data = JSON.parse(session);
        if (data.expires > Date.now()) {
          setAuthenticated(true);
          fetchBuildings();
        } else {
          localStorage.removeItem('onmynumber_admin');
        }
      } catch {
        localStorage.removeItem('onmynumber_admin');
      }
    }
  }, []);

  const fetchBuildings = async () => {
    try {
      const res = await fetch('/api/admin/buildings');
      if (res.ok) {
        const data = await res.json();
        setBuildings(data.buildings || []);
        if (data.buildings?.length > 0 && !selectedBuilding) {
          setSelectedBuilding(data.buildings[0]);
          fetchUnits(data.buildings[0].id);
          fetchLeads(data.buildings[0].id);
        }
      }
    } catch {}
  };

  const fetchUnits = async (buildingId: string) => {
    try {
      const res = await fetch(`/api/admin/units?building_id=${buildingId}`);
      if (res.ok) {
        const data = await res.json();
        setUnits(data.units || []);
      }
    } catch {}
  };

  const fetchLeads = async (buildingId: string) => {
    try {
      const res = await fetch(`/api/admin/leads?building_id=${buildingId}`);
      if (res.ok) {
        const data = await res.json();
        setLeads(data.leads || []);
      }
    } catch {}
  };

  const handleSendOTP = async () => {
    if (!authEmail) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: authEmail }),
      });
      if (res.ok) {
        setEmailSent(true);
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to send OTP');
      }
    } catch {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!otpCode || otpCode.length !== 6) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: authEmail, code: otpCode }),
      });
      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('onmynumber_admin', JSON.stringify({ email: authEmail, expires: Date.now() + 24 * 60 * 60 * 1000 }));
        setAuthenticated(true);
        fetchBuildings();
      } else {
        const data = await res.json();
        setError(data.error || 'Invalid OTP');
      }
    } catch {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('onmynumber_admin');
    setAuthenticated(false);
    setEmailSent(false);
    setOtpCode('');
  };

  const handleBuildingSelect = (building: any) => {
    setSelectedBuilding(building);
    fetchUnits(building.id);
    fetchLeads(building.id);
    setTab('units');
  };

  const handleSaveBuilding = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/buildings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...buildingForm,
          amenities: buildingForm.amenities.split(',').map((a: string) => a.trim()).filter(Boolean),
          lat: parseFloat(buildingForm.lat) || null,
          lng: parseFloat(buildingForm.lng) || null,
        }),
      });
      if (res.ok) {
        fetchBuildings();
        setBuildingForm({
          building_number: '',
          building_name: '',
          makani_number: '',
          phone_number: '',
          area: '',
          city: '',
          lat: '',
          lng: '',
          pm_name: '',
          pm_company: '',
          amenities: '',
          building_rules: '',
        });
      }
    } catch {} finally {
      setLoading(false);
    }
  };

  const handleSaveUnit = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/units', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...unitForm,
          rent_yearly: parseInt(unitForm.rent_yearly) || 0,
          size_sqft: parseInt(unitForm.size_sqft) || 0,
          floor: parseInt(unitForm.floor) || 0,
          photos: unitForm.photos.split(',').map((p: string) => p.trim()).filter(Boolean),
        }),
      });
      if (res.ok) {
        setShowUnitForm(false);
        setEditingUnit(null);
        if (selectedBuilding) fetchUnits(selectedBuilding.id);
        setUnitForm({
          building_id: selectedBuilding?.id || '',
          unit_number: '',
          type: '1 Bed',
          rent_yearly: '',
          available_from: '',
          cheques: '1',
          furnishing: 'Unfurnished',
          size_sqft: '',
          floor: '',
          photos: '',
          floor_plan_url: '',
          status: 'Available',
          description: '',
        });
      }
    } catch {} finally {
      setLoading(false);
    }
  };

  const handleDeleteUnit = async (unitId: string) => {
    if (!confirm('Delete this unit?')) return;
    try {
      await fetch(`/api/admin/units/${unitId}`, { method: 'DELETE' });
      if (selectedBuilding) fetchUnits(selectedBuilding.id);
    } catch {}
  };

  const handleUpdateUnitStatus = async (unitId: string, status: string) => {
    try {
      await fetch(`/api/admin/units/${unitId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (selectedBuilding) fetchUnits(selectedBuilding.id);
    } catch {}
  };

  const handleUpdateTimestamp = async () => {
    if (!selectedBuilding) return;
    try {
      await fetch(`/api/admin/buildings/${selectedBuilding.id}/touch`, { method: 'POST' });
      fetchBuildings();
    } catch {}
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gray-50">
        <Card className="w-full max-w-md" padding="lg">
          <div className="text-center mb-8">
            <Building2 className="w-12 h-12 text-primary-800 mx-auto mb-3" aria-hidden="true" />
            <h1 className="text-h2 font-bold text-gray-900">Admin Login</h1>
            <p className="text-body text-gray-600 mt-1">Enter your email to receive a login code</p>
          </div>

          {!emailSent ? (
            <div className="space-y-4">
              <Input
                label="Email Address"
                type="email"
                placeholder="you@company.com"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                required
                error={error ?? undefined}
              />
              <Button size="lg" className="w-full" onClick={handleSendOTP} loading={loading}>
                <Mail className="w-5 h-5 mr-2" aria-hidden="true" />
                Send Login Code
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-body text-gray-600">Enter the 6-digit code sent to <strong>{authEmail}</strong></p>
              <Input
                label="OTP Code"
                placeholder="123456"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                maxLength={6}
                required
                error={error ?? undefined}
                inputMode="numeric"
              />
              <div className="flex gap-3">
                <Button variant="outline" size="lg" className="flex-1" onClick={() => { setEmailSent(false); setOtpCode(''); }}>
                  <X className="w-5 h-5 mr-2" aria-hidden="true" />
                  Resend
                </Button>
                <Button variant="primary" size="lg" className="flex-1" onClick={handleVerifyOTP} loading={loading}>
                  <Key className="w-5 h-5 mr-2" aria-hidden="true" />
                  Verify
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-40 bg-white border-b border-gray-100 px-4 py-3">
        <div className="mx-auto max-w-7xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <Building2 className="w-8 h-8 text-primary-800" aria-hidden="true" />
              <span className="text-h3 font-bold text-gray-900">OnMyNumber Admin</span>
            </Link>
            <span className="px-3 py-1 text-caption font-medium bg-primary-100 text-primary-800 rounded-full">MVP</span>
          </div>
          <div className="flex items-center gap-4">
            {selectedBuilding && (
              <span className="text-body-sm text-gray-600">Building: <span className="font-semibold">{selectedBuilding.building_number}</span></span>
            )}
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-1.5" aria-hidden="true" />
              Logout
            </Button>
          </div>
        </div>

        <nav className="mx-auto max-w-7xl mt-4 flex gap-1 overflow-x-auto pb-2" role="tablist" aria-label="Admin sections">
          {[
            { id: 'buildings', label: 'Buildings', icon: BuildingIcon },
            { id: 'units', label: 'Units', icon: Home },
            { id: 'leads', label: 'Leads', icon: Users },
            { id: 'profile', label: 'Profile', icon: BuildingIcon },
          ].map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id as any)}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-body-sm whitespace-nowrap transition-colors',
                tab === t.id ? 'bg-primary-800 text-white' : 'text-gray-600 hover:bg-gray-100'
              )}
            >
              <t.icon className="w-4 h-4" aria-hidden="true" />
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6">
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-center justify-between" role="alert">
            {error}
            <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700" aria-label="Dismiss error">
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        )}

        {tab === 'buildings' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-h2 font-bold text-gray-900">Buildings</h2>
              <Button variant="primary" onClick={() => { setSelectedBuilding(null); setTab('profile'); }}>
                <Plus className="w-5 h-5 mr-2" aria-hidden="true" />
                Add Building
              </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {buildings.map((b) => (
                <Card key={b.id} variant="outlined" padding="md" className={cn('cursor-pointer transition-all', selectedBuilding?.id === b.id && 'ring-2 ring-primary-800')}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-h3 font-bold text-gray-900">{b.building_number}</span>
                        {b.is_verified && <Badge variant="success" size="sm"><CheckCircle className="w-3 h-3 mr-1" aria-hidden="true" /> Verified</Badge>}
                      </div>
                      <p className="text-body text-gray-600 truncate">{b.building_name}</p>
                      <p className="text-body-sm text-gray-500">{b.area}, {b.city}</p>
                      <p className="text-body-sm text-gray-500 mt-1">{b.available_count || 0} units available</p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => handleBuildingSelect(b)}>
                      <Edit className="w-4 h-4" aria-hidden="true" />
                    </Button>
                  </div>
                </Card>
              ))}
              {buildings.length === 0 && (
                <Card variant="outlined" padding="lg" className="md:col-span-2 lg:col-span-3 text-center">
                  <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" aria-hidden="true" />
                  <h3 className="text-h3 font-semibold text-gray-900 mb-2">No buildings yet</h3>
                  <p className="text-body text-gray-600 mb-4">Add your first building to get started</p>
                  <Button variant="primary" onClick={() => setTab('profile')}>
                    <Plus className="w-5 h-5 mr-2" aria-hidden="true" />
                    Add Building
                  </Button>
                </Card>
              )}
            </div>
          </div>
        )}

        {tab === 'units' && selectedBuilding && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-h2 font-bold text-gray-900">Units in Building {selectedBuilding.building_number}</h2>
              <Button variant="primary" onClick={() => { setEditingUnit(null); setUnitForm({ ...unitForm, building_id: selectedBuilding.id }); setShowUnitForm(true); }}>
                <Plus className="w-5 h-5 mr-2" aria-hidden="true" />
                Add Unit
              </Button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left" role="table">
                <thead>
                  <tr className="border-b border-gray-200 text-gray-500 text-body-sm">
                    <th className="pb-3 font-medium">Unit</th>
                    <th className="pb-3 font-medium">Type</th>
                    <th className="pb-3 font-medium">Rent/yr</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 font-medium">Available</th>
                    <th className="pb-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {units.map((u) => (
                    <tr key={u.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-4 font-semibold text-gray-900">{u.unit_number}</td>
                      <td className="py-4 text-gray-700">{u.type}</td>
                      <td className="py-4 font-medium text-primary-800">{formatRent(u.rent_yearly).yearly}</td>
                      <td className="py-4">
                        <Badge variant={u.status === 'Available' ? 'success' : u.status === 'Reserved' ? 'warning' : 'default'} size="sm">
                          {u.status}
                        </Badge>
                      </td>
                      <td className="py-4 text-gray-600">{formatDate(u.available_from)}</td>
                      <td className="py-4">
                        <div className="flex items-center gap-2">
                          <select
                            value={u.status}
                            onChange={(e) => handleUpdateUnitStatus(u.id, e.target.value)}
                            className="px-2 py-1 text-body-sm border border-gray-200 rounded-lg bg-white focus:ring-2 focus:ring-primary-800"
                          >
                            {STATUS_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                          </select>
                          <Button variant="ghost" size="sm" onClick={() => { setEditingUnit(u); setUnitForm({ ...unitForm, ...u, rent_yearly: String(u.rent_yearly), size_sqft: String(u.size_sqft), floor: String(u.floor), photos: (u.photos || []).join(', '), available_from: u.available_from?.split('T')[0] || '' }); setShowUnitForm(true); }}>
                            <Edit className="w-4 h-4" aria-hidden="true" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDeleteUnit(u.id)} className="text-red-600 hover:text-red-700">
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {units.length === 0 && (
                <Card variant="outlined" padding="lg" className="text-center">
                  <Home className="w-16 h-16 text-gray-300 mx-auto mb-4" aria-hidden="true" />
                  <h3 className="text-h3 font-semibold text-gray-900 mb-2">No units yet</h3>
                  <Button variant="primary" onClick={() => { setEditingUnit(null); setUnitForm({ ...unitForm, building_id: selectedBuilding.id }); setShowUnitForm(true); }}>
                    <Plus className="w-5 h-5 mr-2" aria-hidden="true" />
                    Add First Unit
                  </Button>
                </Card>
              )}
            </div>
          </div>
        )}

        {tab === 'leads' && selectedBuilding && (
          <div className="space-y-6">
            <h2 className="text-h2 font-bold text-gray-900">Leads for Building {selectedBuilding.building_number}</h2>

            {leads.length === 0 ? (
              <Card variant="outlined" padding="lg" className="text-center">
                <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" aria-hidden="true" />
                <h3 className="text-h3 font-semibold text-gray-900 mb-2">No leads yet</h3>
                <p className="text-body text-gray-600">Inquiries will appear here when tenants submit them</p>
              </Card>
            ) : (
              <div className="space-y-3">
                {leads.map((lead) => (
                  <Card key={lead.id} variant="outlined" padding="md">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div>
                        <p className="text-caption text-gray-500">Name</p>
                        <p className="font-semibold text-gray-900">{lead.name}</p>
                      </div>
                      <div>
                        <p className="text-caption text-gray-500">Phone</p>
                        <p className="font-medium text-gray-900">{lead.phone}</p>
                      </div>
                      <div>
                        <p className="text-caption text-gray-500">Move-in</p>
                        <p className="font-medium text-gray-900">{lead.move_in_date}</p>
                      </div>
                      <div>
                        <p className="text-caption text-gray-500">Unit</p>
                        <p className="font-medium text-gray-900">{lead.unit_id ? `Unit ${lead.unit_id}` : 'Waitlist'}</p>
                      </div>
                      <div className="sm:col-span-2 lg:col-span-2">
                        <p className="text-caption text-gray-500">Budget / Cheques / Furnishing</p>
                        <p className="font-medium text-gray-900">{lead.budget} / {lead.cheques_preferred} / {lead.furnishing_preferred}</p>
                      </div>
                      <div className="sm:col-span-2 lg:col-span-2">
                        <p className="text-caption text-gray-500">Occupants / Viewing</p>
                        <p className="font-medium text-gray-900">{lead.occupants} / {lead.viewing}</p>
                      </div>
                      {lead.message && (
                        <div className="sm:col-span-4 lg:col-span-4">
                          <p className="text-caption text-gray-500">Message</p>
                          <p className="font-medium text-gray-900">{lead.message}</p>
                        </div>
                      )}
                      <div className="sm:col-span-2 lg:col-span-2">
                        <p className="text-caption text-gray-500">Submitted</p>
                        <p className="font-medium text-gray-900">{formatDate(lead.created_at)}</p>
                      </div>
                      <div className="sm:col-span-2 lg:col-span-2 flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => window.open(`https://wa.me/${lead.phone.replace(/[^0-9]/g, '')}`, '_blank')}>
                          <Phone className="w-4 h-4 mr-1.5" aria-hidden="true" />
                          Call
                        </Button>
                        <Button variant="primary" size="sm" onClick={() => window.open(`https://wa.me/${lead.phone.replace(/[^0-9]/g, '')}`, '_blank')}>
                          <MessageSquare className="w-4 h-4 mr-1.5" aria-hidden="true" />
                          WhatsApp
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'profile' && (
          <div className="max-w-2xl space-y-6">
            <h2 className="text-h2 font-bold text-gray-900">{selectedBuilding ? 'Edit Building' : 'Add New Building'}</h2>

            <Card padding="lg">
              <form onSubmit={(e) => { e.preventDefault(); handleSaveBuilding(); }} className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <Input label="Building Number *" placeholder="B12" value={buildingForm.building_number} onChange={(e) => setBuildingForm({ ...buildingForm, building_number: e.target.value })} required />
                  <Input label="Building Name *" placeholder="Al Reem Tower" value={buildingForm.building_name} onChange={(e) => setBuildingForm({ ...buildingForm, building_name: e.target.value })} required />
                  <Input label="Makani Number *" placeholder="12345" value={buildingForm.makani_number} onChange={(e) => setBuildingForm({ ...buildingForm, makani_number: e.target.value })} required />
                  <Input label="Phone Number *" placeholder="+971 2 555 1234" value={buildingForm.phone_number} onChange={(e) => setBuildingForm({ ...buildingForm, phone_number: e.target.value })} required />
                  <Input label="Area *" placeholder="Khalifa City A" value={buildingForm.area} onChange={(e) => setBuildingForm({ ...buildingForm, area: e.target.value })} required />
                  <Input label="City *" placeholder="Abu Dhabi" value={buildingForm.city} onChange={(e) => setBuildingForm({ ...buildingForm, city: e.target.value })} required />
                  <Input label="Latitude" placeholder="24.4539" type="number" step="any" value={buildingForm.lat} onChange={(e) => setBuildingForm({ ...buildingForm, lat: e.target.value })} />
                  <Input label="Longitude" placeholder="54.3773" type="number" step="any" value={buildingForm.lng} onChange={(e) => setBuildingForm({ ...buildingForm, lng: e.target.value })} />
                  <Input label="PM Name" placeholder="Ahmed Al Mansoori" value={buildingForm.pm_name} onChange={(e) => setBuildingForm({ ...buildingForm, pm_name: e.target.value })} />
                  <Input label="PM Company *" placeholder="Al Reem Properties" value={buildingForm.pm_company} onChange={(e) => setBuildingForm({ ...buildingForm, pm_company: e.target.value })} required />
                </div>
                <div>
                  <label className="block text-body-sm font-medium text-gray-700 mb-1.5">Amenities (comma-separated)</label>
                  <Input placeholder="Pool, Gym, Parking, Pet Friendly" value={buildingForm.amenities} onChange={(e) => setBuildingForm({ ...buildingForm, amenities: e.target.value })} />
                </div>
                <div>
                  <label className="block text-body-sm font-medium text-gray-700 mb-1.5">Building Rules</label>
                  <Textarea placeholder="No smoking in common areas. Pets allowed with deposit." value={buildingForm.building_rules} onChange={(e) => setBuildingForm({ ...buildingForm, building_rules: e.target.value })} rows={3} />
                </div>
                <div className="flex gap-3 pt-4 border-t border-gray-100">
                  <Button type="submit" variant="primary" size="lg" loading={loading}>
                    <Save className="w-5 h-5 mr-2" aria-hidden="true" />
                    {selectedBuilding ? 'Update Building' : 'Create Building'}
                  </Button>
                  {selectedBuilding && (
                    <Button type="button" variant="outline" size="lg" onClick={handleUpdateTimestamp}>
                      <Calendar className="w-5 h-5 mr-2" aria-hidden="true" />
                      Update Timestamp
                    </Button>
                  )}
                </div>
              </form>
            </Card>
          </div>
        )}

        {showUnitForm && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => { setShowUnitForm(false); setEditingUnit(null); }} role="dialog" aria-modal="true" aria-label="Unit form">
            <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <CardHeader>
                <CardTitle>{editingUnit ? 'Edit Unit' : 'Add New Unit'}</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={(e) => { e.preventDefault(); handleSaveUnit(); }} className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <Input label="Unit Number *" placeholder="402" value={unitForm.unit_number} onChange={(e) => setUnitForm({ ...unitForm, unit_number: e.target.value })} required />
                    <Input label="Building ID" value={unitForm.building_id} readOnly />
                    <ChipGroup name="type" value={unitForm.type} onChange={(v) => setUnitForm({ ...unitForm, type: v })} options={UNIT_TYPES.map(t => ({ value: t, label: t }))} label="Type *" required />
                    <Input label="Rent (AED/year) *" type="number" placeholder="65000" value={unitForm.rent_yearly} onChange={(e) => setUnitForm({ ...unitForm, rent_yearly: e.target.value })} required />
                    <Input label="Available From *" type="date" value={unitForm.available_from} onChange={(e) => setUnitForm({ ...unitForm, available_from: e.target.value })} required />
                    <ChipGroup name="cheques" value={unitForm.cheques} onChange={(v) => setUnitForm({ ...unitForm, cheques: v })} options={CHEQUES_OPTIONS} label="Cheques *" required />
                    <ChipGroup name="furnishing" value={unitForm.furnishing} onChange={(v) => setUnitForm({ ...unitForm, furnishing: v })} options={FURNISHING_OPTIONS} label="Furnishing *" required />
                    <Input label="Size (sqft) *" type="number" placeholder="850" value={unitForm.size_sqft} onChange={(e) => setUnitForm({ ...unitForm, size_sqft: e.target.value })} required />
                    <Input label="Floor *" type="number" placeholder="4" value={unitForm.floor} onChange={(e) => setUnitForm({ ...unitForm, floor: e.target.value })} required />
                    <ChipGroup name="status" value={unitForm.status} onChange={(v) => setUnitForm({ ...unitForm, status: v })} options={STATUS_OPTIONS} label="Status *" required />
                  </div>
                  <div>
                    <label className="block text-body-sm font-medium text-gray-700 mb-1.5">Photos (comma-separated URLs)</label>
                    <Input placeholder="https://example.com/photo1.jpg, https://example.com/photo2.jpg" value={unitForm.photos} onChange={(e) => setUnitForm({ ...unitForm, photos: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-body-sm font-medium text-gray-700 mb-1.5">Floor Plan URL</label>
                    <Input placeholder="https://example.com/floorplan.jpg" value={unitForm.floor_plan_url} onChange={(e) => setUnitForm({ ...unitForm, floor_plan_url: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-body-sm font-medium text-gray-700 mb-1.5">Description</label>
                    <Textarea placeholder="Spacious 1-bed with balcony, modern kitchen, built-in wardrobes..." value={unitForm.description} onChange={(e) => setUnitForm({ ...unitForm, description: e.target.value })} rows={3} />
                  </div>
                  <div className="flex gap-3 pt-4 border-t border-gray-100">
                    <Button type="button" variant="outline" size="lg" className="flex-1" onClick={() => { setShowUnitForm(false); setEditingUnit(null); }}>
                      <X className="w-5 h-5 mr-2" aria-hidden="true" />
                      Cancel
                    </Button>
                    <Button type="submit" variant="primary" size="lg" loading={loading}>
                      <Save className="w-5 h-5 mr-2" aria-hidden="true" />
                      {editingUnit ? 'Update Unit' : 'Create Unit'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}