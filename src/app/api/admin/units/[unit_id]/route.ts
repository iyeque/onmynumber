import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ unit_id: string }> }
) {
  const { unit_id } = await params;
  const supabase = createClient();

  try {
    const body = await request.json();

    const { data, error } = await supabase
      .from('units')
      .update(body)
      .eq('id', unit_id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Update building last_updated
    await supabase
      .from('buildings')
      .update({ last_updated: new Date().toISOString() })
      .eq('id', data.building_id);

    return NextResponse.json({ unit: data });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ unit_id: string }> }
) {
  const { unit_id } = await params;
  const supabase = createClient();

  const { data: unit } = await supabase
    .from('units')
    .select('building_id')
    .eq('id', unit_id)
    .single();

  const { error } = await supabase
    .from('units')
    .delete()
    .eq('id', unit_id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (unit) {
    await supabase
      .from('buildings')
      .update({ last_updated: new Date().toISOString() })
      .eq('id', unit.building_id);
  }

  return NextResponse.json({ success: true });
}