import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'Valid email required' }, { status: 400 });
    }

    const supabase = createClient();

    // Store OTP in a simple table (in production, use a proper OTP service)
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    const { error } = await supabase.from('admin_otps').upsert({
      email,
      code,
      expires_at: expires,
    });

    if (error) {
      return NextResponse.json({ error: 'Failed to generate OTP' }, { status: 500 });
    }

    // In production, send email here. For MVP, log to console.
    console.log(`[OTP] Email: ${email}, Code: ${code}`);

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}