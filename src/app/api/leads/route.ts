import { createClient } from '@/lib/supabase/server';
import { buildingNumberVariants, normalizePhone } from '@/lib/utils';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const supabase = createClient();

    // Resolve building_id (accept either building_id or building_number)
    let buildingId = body.building_id;
    if (!buildingId) {
      const { data: building } = await supabase
        .from('buildings')
        .select('id')
        .in('building_number', buildingNumberVariants(body.building?.toUpperCase().replace(/\s+/g, '') || ''))
        .maybeSingle();
      buildingId = building?.id;
    }
    if (!buildingId) {
      const { data: building } = await supabase
        .from('buildings')
        .select('id')
        .eq('phone_number_normalized', normalizePhone(body.building))
        .maybeSingle();
      buildingId = building?.id;
    }
    if (!buildingId) {
      return NextResponse.json({ error: 'Building not found' }, { status: 404 });
    }

    // Resolve unit_id (accept unit_id or unit_number)
    let unitId = body.unit_id;
    if (!unitId && body.unit) {
      const { data: unit } = await supabase
        .from('units')
        .select('id')
        .eq('building_id', buildingId)
        .eq('unit_number', body.unit)
        .single();
      unitId = unit?.id;
    }

    const { data, error } = await supabase
      .from('leads')
      .insert({
        building_id: buildingId,
        unit_id: unitId || null,
        name: body.name,
        phone: body.phone,
        move_in_date: body.move_in,
        budget: body.budget,
        cheques_preferred: body.cheques,
        furnishing_preferred: body.furnishing,
        occupants: body.occupants || '',
        viewing: body.viewing || '',
        message: body.message || null,
        whatsapp_sent: false,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ lead: data });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}