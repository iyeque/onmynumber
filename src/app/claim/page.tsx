'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Building2, CheckCircle, Loader2, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { Card, CardContent } from '@/components/ui/Card';

export default function ClaimPage() {
  const [buildingNumber, setBuildingNumber] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [proof, setProof] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const b = new URLSearchParams(window.location.search).get('building');
    if (b) setBuildingNumber(b.toUpperCase().replace(/\s+/g, ''));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/claims', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ building_number: buildingNumber, name, phone, proof }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({ error: 'Failed to submit' }));
        throw new Error(data.error || 'Failed to submit');
      }
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gray-50">
        <Card className="w-full max-w-md text-center" padding="lg">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
            <CheckCircle className="w-8 h-8 text-green-600" aria-hidden="true" />
          </div>
          <h1 className="text-h2 font-bold text-gray-900 mb-2">Claim Received</h1>
          <p className="text-body text-gray-600 mb-6">
            Thanks! We&apos;ll review Building {buildingNumber || 'your building'} and contact you on WhatsApp.
          </p>
          <Link href="/" className="inline-flex items-center gap-2 px-6 py-3 bg-primary-800 text-white rounded-xl font-semibold hover:bg-primary-700 transition-colors">
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
            Back to Search
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="mx-auto max-w-xl">
        <Link href="/" className="inline-flex items-center gap-2 text-body text-gray-600 hover:text-primary-800 transition-colors mb-6">
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          Back to search
        </Link>

        <Card padding="lg">
          <div className="text-center mb-8">
            <Building2 className="w-12 h-12 text-primary-800 mx-auto mb-3" aria-hidden="true" />
            <h1 className="text-h2 font-bold text-gray-900">Claim Your Building</h1>
            <p className="text-body text-gray-600 mt-1">
              Don&apos;t see your building in search? It probably isn&apos;t on OnMyNumber yet. Claim it here and we&apos;ll verify and add it manually.
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Building Number *"
              placeholder="B12"
              value={buildingNumber}
              onChange={(e) => setBuildingNumber(e.target.value.toUpperCase().replace(/\s+/g, ''))}
              required
            />
            <Input
              label="Your Name *"
              placeholder="Ahmed Al Mansoori"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Input
              label="Phone / WhatsApp *"
              type="tel"
              placeholder="+971 50 123 4567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
            <Textarea
              label="Proof / Details"
              placeholder="Your role, property management company, or any details that help us verify."
              value={proof}
              onChange={(e) => setProof(e.target.value)}
              rows={4}
            />

            <Button type="submit" size="lg" className="w-full" loading={loading}>
              {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" aria-hidden="true" /> : null}
              Submit Claim
            </Button>
          </form>

          <p className="mt-6 text-body-sm text-gray-500 text-center">
            This is a manual verification form for MVP. If a building doesn&apos;t appear in search, it probably hasn&apos;t been added yet. We don&apos;t display a building until it&apos;s verified.
          </p>
        </Card>
      </div>
    </div>
  );
}