import { createClient } from '@/lib/supabase/server';
import { buildingNumberVariants, normalizePhone, safeDecodeURIComponent } from '@/lib/utils';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: { building_number: string } }
) {
  const { building_number } = params;

  const supabase = createClient();

  // Accept "TOWER 3", "TOWER3", "TOWER-3", etc. The stored value keeps a
  // space, while URLs often drop it. Try the stored and normalised forms.
  const variants = buildingNumberVariants(building_number);

  const { data: building, error } = await supabase
    .from('buildings')
    .select(`
      *,
      units (
        *
      )
    `)
    .in('building_number', variants)
    .limit(1)
    .maybeSingle();

  // Also allow a phone number in the URL (/b/971557775798).
  if (!building && !error) {
    const digits = safeDecodeURIComponent(building_number).replace(/\D/g, '');
    if (digits.length >= 9) {
      const phoneMatch = await supabase
        .from('buildings')
        .select(`
          *,
          units (
            *
          )
        `)
        .eq('phone_number_normalized', normalizePhone(digits))
        .maybeSingle();

      if (phoneMatch.data) {
        return NextResponse.json({
          building: phoneMatch.data,
          units: phoneMatch.data.units || [],
        });
      }
    }
  }

  if (error || !building) {
    return NextResponse.json({ error: 'Building not found' }, { status: 404 });
  }

  return NextResponse.json({
    building,
    units: building.units || [],
  });
}