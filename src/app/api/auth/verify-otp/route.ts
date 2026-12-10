import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { email, code } = await request.json();

    if (!email || !code || code.length !== 6) {
      return NextResponse.json({ error: 'Invalid email or code' }, { status: 400 });
    }

    const supabase = createClient();

    const { data: otp, error: fetchError } = await supabase
      .from('admin_otps')
      .select('*')
      .eq('email', email)
      .eq('code', code)
      .single();

    if (fetchError || !otp) {
      return NextResponse.json({ error: 'Invalid or expired code' }, { status: 401 });
    }

    if (new Date(otp.expires_at) < new Date()) {
      return NextResponse.json({ error: 'Code expired' }, { status: 401 });
    }

    // Delete used OTP
    await supabase.from('admin_otps').delete().eq('id', otp.id);

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}