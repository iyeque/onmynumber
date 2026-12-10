import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import { normalizePhone } from '@/lib/utils';

export async function GET() {
  const supabase = createClient();

  const { data: buildings, error } = await supabase
    .from('buildings')
    .select(`
      *,
      units!inner(status)
    `)
    .eq('units.status', 'Available')
    .order('building_number');

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    buildings: buildings?.map((b: any) => ({
      ...b,
      available_count: b.units?.length || 0,
    })) || [],
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const supabase = createClient();

    const phoneNormalized = normalizePhone(body.phone_number);

    const { data, error } = await supabase
      .from('buildings')
      .insert({
        building_number: body.building_number.toUpperCase().replace(/\s+/g, ''),
        building_name: body.building_name,
        makani_number: body.makani_number,
        phone_number: body.phone_number,
        phone_number_normalized: phoneNormalized,
        area: body.area,
        city: body.city,
        lat: body.lat,
        lng: body.lng,
        photo_url: body.photo_url || null,
        amenities: body.amenities || [],
        building_rules: body.building_rules || null,
        pm_name: body.pm_name,
        pm_company: body.pm_company,
        pm_whatsapp: body.pm_whatsapp || body.phone_number,
        is_verified: false,
        qr_code_url: null,
        last_updated: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Generate QR code URL
    const qrUrl = `${process.env.NEXT_PUBLIC_APP_URL}/b/${data.building_number}`;
    await supabase
      .from('buildings')
      .update({ qr_code_url: qrUrl })
      .eq('id', data.id);

    return NextResponse.json({ building: { ...data, qr_code_url: qrUrl } });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}