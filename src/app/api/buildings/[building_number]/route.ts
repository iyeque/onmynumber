import { createClient } from '@/lib/supabase/server';
import { normalizeBuildingNumber } from '@/lib/utils';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: { building_number: string } }
) {
  const { building_number } = params;
  const normalized = normalizeBuildingNumber(building_number);

  const supabase = createClient();

  const { data: building, error } = await supabase
    .from('buildings')
    .select(`
      *,
      units (
        *
      )
    `)
    .eq('building_number', normalized)
    .maybeSingle();

  // "TOWER 3" is stored with a space while the URL is normalised without it.
  // Fall back to the exact stored value so both forms resolve.
  if (!building && !error && building_number !== normalized) {
    const fallback = await supabase
      .from('buildings')
      .select(`
        *,
        units (
          *
        )
      `)
      .eq('building_number', building_number)
      .maybeSingle();

    if (fallback.data) {
      return NextResponse.json({
        building: fallback.data,
        units: fallback.data.units || [],
      });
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