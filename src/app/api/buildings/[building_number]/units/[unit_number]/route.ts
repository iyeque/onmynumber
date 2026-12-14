import { createClient } from '@/lib/supabase/server';
import { buildingNumberVariants, normalizePhone, safeDecodeURIComponent } from '@/lib/utils';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: { building_number: string; unit_number: string } }
) {
  const { building_number, unit_number } = params;
  const unitNumber = safeDecodeURIComponent(unit_number);

  const supabase = createClient();

  // Resolve the building first (handles "TOWER 3" vs "TOWER3", encoding, case),
  // then look up the unit by id so the match does not depend on the exact
  // stored spelling of the building number. Phone numbers in the URL also work.
  let building: any = null;
  let buildingError: any = null;

  const { data: byNumber } = await supabase
    .from('buildings')
    .select('*')
    .in('building_number', buildingNumberVariants(building_number))
    .limit(1)
    .maybeSingle();
  if (byNumber) building = byNumber;

  if (!building) {
    const digits = safeDecodeURIComponent(building_number).replace(/\D/g, '');
    if (digits.length >= 9) {
      const { data: byPhone, error: phoneError } = await supabase
        .from('buildings')
        .select('*')
        .eq('phone_number_normalized', normalizePhone(digits))
        .limit(1)
        .maybeSingle();
      if (phoneError) buildingError = phoneError;
      if (byPhone) building = byPhone;
    }
  }

  if (buildingError || !building) {
    return NextResponse.json({ error: 'Unit not found' }, { status: 404 });
  }

  const { data: unit, error } = await supabase
    .from('units')
    .select('*')
    .eq('building_id', building.id)
    .eq('unit_number', unitNumber)
    .maybeSingle();

  if (error || !unit) {
    return NextResponse.json({ error: 'Unit not found' }, { status: 404 });
  }

  // Get other units in the same building
  const { data: otherUnits } = await supabase
    .from('units')
    .select('*')
    .eq('building_id', building.id)
    .neq('id', unit.id)
    .order('rent_yearly', { ascending: true })
    .limit(5);

  return NextResponse.json({
    unit,
    building,
    otherUnits: otherUnits || [],
  });
}