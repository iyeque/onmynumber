import { createClient } from '@supabase/supabase-js';
import QRCode from 'qrcode';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase env vars');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);
const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

async function generateQRCodes() {
  console.log('📱 Generating QR codes for all buildings...');

  const { data: buildings, error } = await supabase
    .from('buildings')
    .select('id, building_number')
    .is('qr_code_url', null);

  if (error) {
    console.error('❌ Failed to fetch buildings:', error.message);
    process.exit(1);
  }

  if (!buildings || buildings.length === 0) {
    console.log('✅ All buildings already have QR codes');
    return;
  }

  for (const building of buildings) {
    const qrUrl = `${appUrl}/b/${building.building_number}`;
    try {
      const qrDataUrl = await QRCode.toDataURL(qrUrl, { width: 300, margin: 2 });
      await supabase.from('buildings').update({ qr_code_url: qrDataUrl }).eq('id', building.id);
      console.log(`✅ ${building.building_number}: QR generated`);
    } catch (e) {
      console.error(`❌ ${building.building_number}:`, e);
    }
  }

  console.log('\n🎉 QR generation complete!');
}

generateQRCodes().catch(console.error);