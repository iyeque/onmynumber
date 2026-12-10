import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(
  request: NextRequest,
  { params }: { params: { building_id: string } }
) {
  const { building_id } = params;
  const supabase = createClient();

  const { error } = await supabase
    .from('buildings')
    .update({ last_updated: new Date().toISOString() })
    .eq('id', building_id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}