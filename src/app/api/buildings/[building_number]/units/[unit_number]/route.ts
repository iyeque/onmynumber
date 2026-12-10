import { createClient } from '@/lib/supabase/server';
import { normalizeBuildingNumber } from '@/lib/utils';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: { building_number: string; unit_number: string } }
) {
  const { building_number, unit_number } = params;
  const normalizedBuilding = normalizeBuildingNumber(building_number);

  const supabase = createClient();

  const { data: unit, error } = await supabase
    .from('units')
    .select(`
      *,
      building:buildings(*)
    `)
    .eq('building.building_number', normalizedBuilding)
    .eq('unit_number', unit_number)
    .single();

  if (error || !unit) {
    return NextResponse.json({ error: 'Unit not found' }, { status: 404 });
  }

  // Get other units in the same building
  const { data: otherUnits } = await supabase
    .from('units')
    .select('*')
    .eq('building_id', unit.building_id)
    .neq('id', unit.id)
    .order('rent_yearly', { ascending: true })
    .limit(5);

  return NextResponse.json({
    unit,
    building: unit.building,
    otherUnits: otherUnits || [],
  });
}