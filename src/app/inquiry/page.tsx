'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Loader2, CheckCircle, AlertCircle, Building2, Home, User, Phone, Calendar, CreditCard, Users, Eye, MessageSquare, Send, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { ChipGroup } from '@/components/ui/Chip';
import { Card, CardContent } from '@/components/ui/Card';
import { formatRent } from '@/lib/utils';
import { cn } from '@/lib/cn';

const MOVE_IN_OPTIONS = [
  { value: 'now', label: 'Now' },
  { value: '1month', label: 'Within 1 Month' },
  { value: '1-3months', label: '1-3 Months' },
  { value: 'browsing', label: 'Just Browsing' },
];

const BUDGET_OPTIONS = [
  { value: 'yes', label: 'Yes, matches rent' },
  { value: 'negotiate', label: 'Need to negotiate' },
];

const CHEQUES_OPTIONS = [
  { value: '1', label: '1 Cheque' },
  { value: '2', label: '2 Cheques' },
  { value: '4', label: '4 Cheques' },
  { value: '12', label: '12 Cheques' },
  { value: 'unsure', label: 'Not sure' },
];

const FURNISHING_OPTIONS = [
  { value: 'unfurnished', label: 'Unfurnished is fine' },
  { value: 'furnished', label: 'Need Furnished' },
];

const OCCUPANTS_OPTIONS = [
  { value: 'single', label: 'Single' },
  { value: 'couple', label: 'Couple' },
  { value: 'family', label: 'Family' },
  { value: 'company', label: 'Company' },
];

const VIEWING_OPTIONS = [
  { value: 'yes', label: 'Yes, schedule viewing' },
  { value: 'photos', label: 'Just need photos' },
  { value: 'price', label: 'Just need price confirmation' },
];

interface InquiryData {
  building: string;
  unit?: string;
  waitlist?: boolean;
  name: string;
  phone: string;
  move_in: string;
  budget: string;
  cheques: string;
  furnishing: string;
  occupants: string;
  viewing: string;
  message: string;
}

export default function InquiryPage() {
  const router = useRouter();
  const [buildingNumber, setBuildingNumber] = useState('');
  const [unitNumber, setUnitNumber] = useState('');
  const [isWaitlist, setIsWaitlist] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setBuildingNumber(params.get('building') || '');
    setUnitNumber(params.get('unit') || '');
    setIsWaitlist(params.get('waitlist') === 'true');
  }, []);

  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);

  const [formData, setFormData] = useState<InquiryData>({
    building: buildingNumber,
    unit: unitNumber || undefined,
    waitlist: isWaitlist,
    name: '',
    phone: '',
    move_in: '',
    budget: '',
    cheques: '',
    furnishing: '',
    occupants: '',
    viewing: '',
    message: '',
  });

  const [unitInfo, setUnitInfo] = useState<{ type: string; rent: number } | null>(null);

  useEffect(() => {
    const fetchUnitInfo = async () => {
      if (unitNumber && buildingNumber) {
        try {
          const res = await fetch(`/api/buildings/${encodeURIComponent(buildingNumber)}/units/${encodeURIComponent(unitNumber)}`);
          if (res.ok) {
            const data = await res.json();
            setUnitInfo({ type: data.unit.type, rent: data.unit.rent_yearly });
          }
        } catch {}
      } else if (buildingNumber) {
        try {
          const res = await fetch(`/api/buildings/${encodeURIComponent(buildingNumber)}`);
          if (res.ok) {
            const data = await res.json();
            setUnitInfo({ type: 'your preferred type', rent: 0 });
          }
        } catch {}
      }
    };
    fetchUnitInfo();
  }, [buildingNumber, unitNumber]);

  const handleChange = (field: keyof InquiryData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (error) setError(null);
  };

  const validateStep = (): boolean => {
    if (step === 0) {
      if (!formData.name.trim()) {
        setError('Please enter your name');
        return false;
      }
      return true;
    }
    if (step === 1) {
      if (!formData.phone.trim()) {
        setError('Please enter your phone number');
        return false;
      }
      return true;
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep()) {
      setStep((prev) => Math.min(prev + 1, 8));
      setError(null);
    }
  };

  const handleBack = () => {
    setStep((prev) => Math.max(prev - 1, 0));
    setError(null);
  };

  const buildWhatsAppMessage = (): string => {
    const { name, phone, move_in, budget, cheques, furnishing, occupants, viewing, message, building, unit } = formData;
    const moveInLabels: Record<string, string> = {
      now: 'Now',
      '1month': 'Within 1 Month',
      '1-3months': '1-3 Months',
      browsing: 'Just Browsing',
    };
    const budgetLabels: Record<string, string> = {
      yes: 'Yes, matches rent',
      negotiate: 'Need to negotiate',
    };
    const furnishingLabels: Record<string, string> = {
      unfurnished: 'Unfurnished is fine',
      furnished: 'Need Furnished',
    };
    const occupantsLabels: Record<string, string> = {
      single: 'Single',
      couple: 'Couple',
      family: 'Family',
      company: 'Company',
    };
    const viewingLabels: Record<string, string> = {
      yes: 'Yes, schedule viewing',
      photos: 'Just need photos',
      price: 'Just need price confirmation',
    };

    let msg = `Hi, I'm ${name} from OnMyNumber. `;
    if (unit) {
      msg += `I'm interested in Building ${building}, Unit ${unit} (${unitInfo?.type}, ${formatRent(unitInfo?.rent || 0).yearly}/yr).\n`;
    } else {
      msg += `I'd like to join the waitlist for ${unitInfo?.type || 'a unit'} in Building ${building}.\n`;
    }
    msg += `Move-in: ${moveInLabels[move_in] || move_in}\n`;
    msg += `Budget: ${budgetLabels[budget] || budget}\n`;
    msg += `Cheques: ${cheques}\n`;
    msg += `Furnishing: ${furnishingLabels[furnishing] || furnishing}\n`;
    msg += `Occupants: ${occupantsLabels[occupants] || occupants}\n`;
    msg += `Viewing: ${viewingLabels[viewing] || viewing}\n`;
    if (message) msg += `Message: ${message}\n`;
    msg += `My number: ${phone}`;

    return msg;
  };

  const handleSubmit = async () => {
    if (!validateStep()) return;

    setLoading(true);
    setError(null);

    try {
      const whatsappMessage = buildWhatsAppMessage();
      const phone = buildingNumber ? (await fetch(`/api/buildings/${encodeURIComponent(buildingNumber)}`).then(r => r.json()).then(d => d.building?.phone_number || '').catch(() => '')) : '';
      const cleanPhone = phone.replace(/[^0-9]/g, '');
      const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(whatsappMessage)}`;

      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, whatsapp_sent: false }),
      });

      setWhatsappUrl(whatsappUrl);
      setSuccess(true);
    } catch {
      setError('Failed to submit. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { label: 'Name', icon: User },
    { label: 'Phone', icon: Phone },
    { label: 'Move-in', icon: Calendar },
    { label: 'Budget', icon: CreditCard },
    { label: 'Cheques', icon: CreditCard },
    { label: 'Furnishing', icon: Home },
    { label: 'Occupants', icon: Users },
    { label: 'Viewing', icon: Eye },
    { label: 'Message', icon: MessageSquare },
  ];

  const currentField = steps[step]?.label || '';

  if (success && whatsappUrl) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <div className="sticky top-16 z-30 bg-white border-b border-gray-100 px-4 py-3">
          <div className="mx-auto max-w-xl flex items-center gap-3">
            <Link href={`/b/${buildingNumber}`} className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-colors" aria-label="Back to building">
              <ChevronLeft className="w-6 h-6" aria-hidden="true" />
            </Link>
            <h1 className="text-h2 font-bold text-gray-900">Lead Sent</h1>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center px-4 py-12">
          <Card className="w-full max-w-xl text-center" padding="lg">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle className="w-10 h-10 text-green-600" aria-hidden="true" />
            </div>
            <h2 className="text-h2 font-bold text-gray-900 mb-2">Lead Sent to Building {buildingNumber}</h2>
            <p className="text-body text-gray-600 mb-6">
              The building manager will reply on WhatsApp with details about {unitNumber ? `Unit ${unitNumber}` : 'availability'}.
            </p>
            <div className="space-y-3">
              <Button size="lg" className="w-full" onClick={() => window.open(whatsappUrl, '_blank')}>
                <MessageSquare className="w-5 h-5 mr-2" aria-hidden="true" />
                Open WhatsApp
              </Button>
              <Button variant="outline" size="lg" className="w-full" onClick={() => router.push(`/b/${buildingNumber}`)}>
                <Building2 className="w-5 h-5 mr-2" aria-hidden="true" />
                Back to Building
              </Button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <Input
            label="Your Name"
            placeholder="John Doe"
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            autoFocus
            required
            error={step === 0 && error ? error : undefined}
          />
        );
      case 1:
        return (
          <Input
            label="Your Phone / WhatsApp"
            type="tel"
            placeholder="+971 50 123 4567"
            value={formData.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
            required
            error={step === 1 && error ? error : undefined}
            helperText="We'll use this for WhatsApp"
          />
        );
      case 2:
        return (
          <ChipGroup
            name="move_in"
            value={formData.move_in}
            onChange={(v) => handleChange('move_in', v)}
            options={MOVE_IN_OPTIONS}
            label="When do you want to move in?"
            required
            error={step === 2 && error ? error : undefined}
          />
        );
      case 3:
        return (
          <ChipGroup
            name="budget"
            value={formData.budget}
            onChange={(v) => handleChange('budget', v)}
            options={BUDGET_OPTIONS}
            label="Budget confirmed?"
            required
            error={step === 3 && error ? error : undefined}
          />
        );
      case 4:
        return (
          <ChipGroup
            name="cheques"
            value={formData.cheques}
            onChange={(v) => handleChange('cheques', v)}
            options={CHEQUES_OPTIONS}
            label="How many cheques?"
            required
            error={step === 4 && error ? error : undefined}
          />
        );
      case 5:
        return (
          <ChipGroup
            name="furnishing"
            value={formData.furnishing}
            onChange={(v) => handleChange('furnishing', v)}
            options={FURNISHING_OPTIONS}
            label="Furnishing?"
            required
            error={step === 5 && error ? error : undefined}
          />
        );
      case 6:
        return (
          <ChipGroup
            name="occupants"
            value={formData.occupants}
            onChange={(v) => handleChange('occupants', v)}
            options={OCCUPANTS_OPTIONS}
            label="Who will live here?"
            required
            error={step === 6 && error ? error : undefined}
          />
        );
      case 7:
        return (
          <ChipGroup
            name="viewing"
            value={formData.viewing}
            onChange={(v) => handleChange('viewing', v)}
            options={VIEWING_OPTIONS}
            label="Want a viewing?"
            required
            error={step === 7 && error ? error : undefined}
          />
        );
      case 8:
        return (
          <Textarea
            label="Extra Message (Optional)"
            placeholder="Anything else? Pets, parking, etc."
            value={formData.message}
            onChange={(e) => handleChange('message', e.target.value)}
            rows={4}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="sticky top-16 z-30 bg-white border-b border-gray-100 px-4 py-3">
        <div className="mx-auto max-w-xl flex items-center gap-3">
          <Link href={`/b/${buildingNumber}`} className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-colors" aria-label="Back to building">
            <ChevronLeft className="w-6 h-6" aria-hidden="true" />
          </Link>
          <div className="flex-1">
            <h1 className="text-h2 font-bold text-gray-900">Inquiry</h1>
            <p className="text-body-sm text-gray-500">
              {unitNumber
                ? `Unit ${unitNumber} in Building ${buildingNumber} — ${unitInfo ? formatRent(unitInfo.rent).yearly + '/yr' : ''}`
                : `Waitlist for Building ${buildingNumber}`}
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="mx-auto max-w-xl space-y-6">
          <div className="hidden md:flex items-center gap-1 mb-4" role="progressbar" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={steps.length} aria-label="Inquiry progress">
            {steps.map((s, i) => (
              <div key={s.label} className="flex-1 flex items-center gap-1">
                <div
                  className={cn(
                    'h-1 rounded-full transition-colors',
                    i < step ? 'bg-primary-800' : i === step ? 'bg-primary-800' : 'bg-gray-200'
                  )}
                />
                {i < steps.length - 1 && <div className="flex-1 h-1 rounded-full bg-gray-200" />}
              </div>
            ))}
          </div>

          <div className="text-center mb-4">
            <p className="text-body-sm font-medium text-gray-700">Step {step + 1} of {steps.length}</p>
            <p className="text-h3 font-semibold text-gray-900 mt-1">{currentField}</p>
          </div>

          <Card padding="lg">
            <CardContent className="space-y-6">
              {renderStep()}

              <div className="flex gap-3 pt-4 border-t border-gray-100">
                {step > 0 && (
                  <Button variant="outline" size="lg" className="flex-1" onClick={handleBack}>
                    <ChevronLeft className="w-5 h-5 mr-2" aria-hidden="true" />
                    Back
                  </Button>
                )}
                {step < steps.length - 1 ? (
                  <Button variant="primary" size="lg" className="flex-1" onClick={handleNext} loading={loading}>
                    Next
                    <ChevronRight className="w-5 h-5 ml-2" aria-hidden="true" />
                  </Button>
                ) : (
                  <Button variant="primary" size="lg" className="flex-1" onClick={handleSubmit} loading={loading}>
                    <Send className="w-5 h-5 mr-2" aria-hidden="true" />
                    Send to WhatsApp
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          <p className="text-center text-body-sm text-gray-500">
            By submitting, you agree to share your details with the building manager via WhatsApp.
          </p>
        </div>
      </div>
    </div>
  );
}