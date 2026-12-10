import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const buildingId = searchParams.get('building_id');

  if (!buildingId) {
    return NextResponse.json({ error: 'building_id required' }, { status: 400 });
  }

  const supabase = createClient();

  const { data: leads, error } = await supabase
    .from('leads')
    .select(`
      *,
      unit:units(unit_number, type, rent_yearly)
    `)
    .eq('building_id', buildingId)
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ leads: leads || [] });
}