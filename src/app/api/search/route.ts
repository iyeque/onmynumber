import { createClient } from '@/lib/supabase/server';
import { normalizePhone } from '@/lib/utils';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q') || '';
  const normalizedPhone = normalizePhone(q);

  // Phone-only search: ignore building numbers, Makani and names.
  if (!/^\d+$/.test(normalizedPhone) || normalizedPhone.length < 9) {
    return NextResponse.json({ results: [] });
  }

  const supabase = createClient();

  // Try phone_number (normalized)
  const { data: phoneMatch } = await supabase
    .from('buildings')
    .select(`
      *,
      units!inner(status)
    `)
    .eq('phone_number_normalized', normalizedPhone)
    .eq('units.status', 'Available');

  if (phoneMatch && phoneMatch.length > 0) {
    return NextResponse.json({
      results: phoneMatch.map((b: any) => ({
        building: b,
        available_count: b.units?.length || 0,
      })),
    });
  }

  return NextResponse.json({ results: [] });
}