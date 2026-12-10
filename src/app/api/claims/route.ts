import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const supabase = createClient();

    const buildingNumber = (body.building_number || '').toUpperCase().replace(/\s+/g, '');
    if (!buildingNumber || !body.name || !body.phone) {
      return NextResponse.json({ error: 'Building number, name, and phone are required' }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('building_claims')
      .insert({
        building_number: buildingNumber,
        name: body.name,
        phone: body.phone,
        proof: body.proof || null,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ claim: data });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}