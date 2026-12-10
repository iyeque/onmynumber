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
    .single();

  if (error || !building) {
    return NextResponse.json({ error: 'Building not found' }, { status: 404 });
  }

  return NextResponse.json({
    building,
    units: building.units || [],
  });
}