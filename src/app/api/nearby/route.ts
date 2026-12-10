import { createClient } from '@/lib/supabase/server';
import { haversineDistance } from '@/lib/utils';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const lat = parseFloat(searchParams.get('lat') || '');
  const lng = parseFloat(searchParams.get('lng') || '');
  const radius = parseFloat(searchParams.get('radius') || '150');

  if (isNaN(lat) || isNaN(lng)) {
    return NextResponse.json({ error: 'Invalid coordinates', buildings: [] }, { status: 400 });
  }

  const supabase = createClient();

  const { data: buildings } = await supabase
    .from('buildings')
    .select(`
      *,
      units!inner(status)
    `)
    .eq('units.status', 'Available')
    .not('lat', 'is', null)
    .not('lng', 'is', null);

  if (!buildings) {
    return NextResponse.json({ buildings: [] });
  }

  const nearby = buildings
    .map((b: any) => ({
      building: b,
      available_count: b.units?.length || 0,
      distance: haversineDistance(lat, lng, b.lat, b.lng),
    }))
    .filter((b) => b.distance <= radius)
    .sort((a, b) => a.distance - b.distance);

  return NextResponse.json({ buildings: nearby });
}