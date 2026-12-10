import { createClient } from '@/lib/supabase/server';
import { normalizePhone, normalizeBuildingNumber } from '@/lib/utils';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const q = searchParams.get('q') || '';
  const normalized = q.trim().replace(/\s+/g, '');
  const normalizedPhone = normalizePhone(q);

  if (!normalized) {
    return NextResponse.json({ results: [] });
  }

  const supabase = createClient();

  // Try exact building_number match
  const { data: exactMatch } = await supabase
    .from('buildings')
    .select(`
      *,
      units!inner(status)
    `)
    .eq('building_number', normalized.toUpperCase())
    .eq('units.status', 'Available')
    .limit(1);

  if (exactMatch && exactMatch.length > 0) {
    return NextResponse.json({
      results: exactMatch.map((b: any) => ({
        building: b,
        available_count: b.units?.length || 0,
      })),
    });
  }

  // Try makani_number
  const { data: makaniMatch } = await supabase
    .from('buildings')
    .select(`
      *,
      units!inner(status)
    `)
    .eq('makani_number', normalized)
    .eq('units.status', 'Available');

  if (makaniMatch && makaniMatch.length > 0) {
    return NextResponse.json({
      results: makaniMatch.map((b: any) => ({
        building: b,
        available_count: b.units?.length || 0,
      })),
    });
  }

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

  // Fuzzy building_name search
  const { data: nameMatch } = await supabase
    .from('buildings')
    .select(`
      *,
      units!inner(status)
    `)
    .ilike('building_name', `%${normalized}%`)
    .eq('units.status', 'Available')
    .limit(10);

  if (nameMatch && nameMatch.length > 0) {
    return NextResponse.json({
      results: nameMatch.map((b: any) => ({
        building: b,
        available_count: b.units?.length || 0,
      })),
    });
  }

  return NextResponse.json({ results: [] });
}