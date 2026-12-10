import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const buildingId = searchParams.get('building_id');

  if (!buildingId) {
    return NextResponse.json({ error: 'building_id required' }, { status: 400 });
  }

  const supabase = createClient();

  const { data: units, error } = await supabase
    .from('units')
    .select('*')
    .eq('building_id', buildingId)
    .order('rent_yearly', { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ units: units || [] });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const supabase = createClient();

    const { data, error } = await supabase
      .from('units')
      .upsert({
        building_id: body.building_id,
        unit_number: body.unit_number,
        type: body.type,
        rent_yearly: body.rent_yearly,
        available_from: body.available_from,
        cheques: body.cheques,
        furnishing: body.furnishing,
        size_sqft: body.size_sqft,
        floor: body.floor,
        photos: body.photos || [],
        floor_plan_url: body.floor_plan_url || null,
        status: body.status,
        description: body.description || null,
      }, { onConflict: 'building_id,unit_number' })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Update building last_updated
    await supabase
      .from('buildings')
      .update({ last_updated: new Date().toISOString() })
      .eq('id', body.building_id);

    return NextResponse.json({ unit: data });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}