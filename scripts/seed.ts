import { createClient } from '@supabase/supabase-js';
import QRCode from 'qrcode';
import { normalizePhone } from '../src/lib/utils';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase env vars');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const DEMO_BUILDINGS = [
  {
    building_number: 'B12',
    building_name: 'Al Reem Tower',
    makani_number: '12345',
    phone_number: '+971 58 919 5089',
    area: 'Khalifa City A',
    city: 'Abu Dhabi',
    lat: 24.4539,
    lng: 54.3773,
    photo_url: '/placeholders/building-1.svg',
    pm_name: 'Max',
    pm_company: 'Demo Property Management',
    amenities: ['Pool', 'Gym', 'Parking', 'Pet Friendly', '24/7 Security', 'Elevator'],
    building_rules: 'No smoking in common areas. Pets allowed with 2000 AED deposit. Quiet hours 10 PM - 7 AM.',
    units: [
      {
        unit_number: '402',
        type: '1 Bed',
        rent_yearly: 65000,
        available_from: '2025-01-15',
        cheques: '4',
        furnishing: 'Unfurnished',
        size_sqft: 850,
        floor: 4,
        photos: ['/placeholders/unit-1.svg', '/placeholders/unit-2.svg'],
        floor_plan_url: null,
        status: 'Available',
        description: 'Bright 1-bedroom with balcony, modern kitchen, built-in wardrobes, sea view.',
      },
      {
        unit_number: '701',
        type: '2 Bed',
        rent_yearly: 95000,
        available_from: '2025-02-01',
        cheques: '2',
        furnishing: 'Furnished',
        size_sqft: 1200,
        floor: 7,
        photos: ['/placeholders/unit-3.svg', '/placeholders/unit-4.svg'],
        floor_plan_url: null,
        status: 'Available',
        description: 'Spacious 2-bed fully furnished, marble floors, designer kitchen, marina view.',
      },
      {
        unit_number: '105',
        type: 'Studio',
        rent_yearly: 42000,
        available_from: '2025-01-20',
        cheques: '4',
        furnishing: 'Unfurnished',
        size_sqft: 500,
        floor: 1,
        photos: ['/placeholders/unit-5.svg'],
        floor_plan_url: null,
        status: 'Available',
        description: 'Efficient studio layout, high ceilings, large window, parking included.',
      },
    ],
  },
  {
    building_number: 'C-14',
    building_name: 'Marina Heights',
    makani_number: '67890',
    phone_number: '+971 52 625 2152',
    area: 'Al Reem Island',
    city: 'Abu Dhabi',
    lat: 24.4877,
    lng: 54.3634,
    photo_url: '/placeholders/building-2.svg',
    pm_name: 'Wilma',
    pm_company: 'Demo Property Management',
    amenities: ['Pool', 'Gym', 'Parking', 'Concierge', 'WiFi', 'Elevator'],
    building_rules: 'No pets. No smoking. Guest parking limited to 2 hours.',
    units: [
      {
        unit_number: '1203',
        type: '2 Bed',
        rent_yearly: 110000,
        available_from: '2025-01-10',
        cheques: '1',
        furnishing: 'Unfurnished',
        size_sqft: 1350,
        floor: 12,
        photos: ['/placeholders/unit-6.svg', '/placeholders/unit-7.svg'],
        floor_plan_url: null,
        status: 'Available',
        description: 'Premium 2-bed with maid room, floor-to-ceiling windows, marina view.',
      },
      {
        unit_number: '506',
        type: '1 Bed',
        rent_yearly: 72000,
        available_from: '2025-02-15',
        cheques: '4',
        furnishing: 'Furnished',
        size_sqft: 900,
        floor: 5,
        photos: ['/placeholders/unit-8.svg'],
        floor_plan_url: null,
        status: 'Available',
        description: 'Modern 1-bed fully furnished, smart home features, balcony.',
      },
      {
        unit_number: '201',
        type: '1 Bed',
        rent_yearly: 68000,
        available_from: '2025-03-01',
        cheques: '2',
        furnishing: 'Unfurnished',
        size_sqft: 800,
        floor: 2,
        photos: ['/placeholders/unit-1.svg'],
        floor_plan_url: null,
        status: 'Occupied',
        description: 'Currently occupied until Feb 2025.',
      },
    ],
  },
  {
    building_number: 'TOWER 3',
    building_name: 'Raha Gardens Tower',
    makani_number: '11223',
    phone_number: '+971 55 777 5798',
    area: 'Al Raha Gardens',
    city: 'Abu Dhabi',
    lat: 24.4333,
    lng: 54.5667,
    photo_url: '/placeholders/building-3.svg',
    pm_name: 'Rajah',
    pm_company: 'Demo Property Management',
    amenities: ['Pool', 'Gym', 'Parking', 'Pet Friendly', '24/7 Security', 'Elevator', 'Playground'],
    building_rules: 'Family building. Pets welcome. BBQ on balconies not permitted.',
    units: [
      {
        unit_number: '301',
        type: '3 Bed',
        rent_yearly: 140000,
        available_from: '2025-04-01',
        cheques: '4',
        furnishing: 'Unfurnished',
        size_sqft: 1800,
        floor: 3,
        photos: ['/placeholders/unit-1.svg'],
        floor_plan_url: null,
        status: 'Occupied',
        description: 'Large family unit, currently occupied.',
      },
      {
        unit_number: '302',
        type: '2 Bed',
        rent_yearly: 105000,
        available_from: '2025-02-01',
        cheques: '2',
        furnishing: 'Furnished',
        size_sqft: 1250,
        floor: 3,
        photos: ['/placeholders/unit-6.svg', '/placeholders/unit-7.svg'],
        floor_plan_url: null,
        status: 'Available',
        description: 'Bright 2-bed with kitchenette, balcony, and community access.',
      },
      {
        unit_number: '303',
        type: '3 Bed',
        rent_yearly: 135000,
        available_from: '2025-03-15',
        cheques: '4',
        furnishing: 'Unfurnished',
        size_sqft: 1700,
        floor: 4,
        photos: ['/placeholders/unit-7.svg'],
        floor_plan_url: null,
        status: 'Available',
        description: 'Spacious 3-bed family home with maid room and parking.',
      },
      {
        unit_number: '304',
        type: 'Studio',
        rent_yearly: 55000,
        available_from: '2025-02-20',
        cheques: '4',
        furnishing: 'Unfurnished',
        size_sqft: 550,
        floor: 1,
        photos: ['/placeholders/unit-8.svg'],
        floor_plan_url: null,
        status: 'Available',
        description: 'Compact studio, walk-in closet, building amenities included.',
      },
    ],
  },
];

async function seed() {
  console.log('🌱 Starting database seed...');

  for (const buildingData of DEMO_BUILDINGS) {
    const { units, ...buildingFields } = buildingData;

    // Upsert building
    const phoneNormalized = normalizePhone(buildingFields.phone_number);
    const qrUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/b/${buildingFields.building_number}`;

    const { data: building, error: buildingError } = await supabase
      .from('buildings')
      .upsert({
        ...buildingFields,
        phone_number_normalized: phoneNormalized,
        qr_code_url: qrUrl,
        is_verified: true,
        last_updated: new Date().toISOString(),
      }, { onConflict: 'building_number' })
      .select()
      .single();

    if (buildingError) {
      console.error(`❌ Building ${buildingFields.building_number}:`, buildingError.message);
      continue;
    }

    console.log(`✅ Building: ${building.building_number} - ${building.building_name}`);

    // Generate QR code
    try {
      const qrDataUrl = await QRCode.toDataURL(qrUrl, { width: 300, margin: 2 });
      await supabase.from('buildings').update({ qr_code_url: qrDataUrl }).eq('id', building.id);
      console.log(`   📱 QR code generated`);
    } catch (e) {
      console.warn(`   ⚠️ QR generation failed for ${building.building_number}`);
    }

    // Upsert units
    for (const unit of units) {
      const { error: unitError } = await supabase
        .from('units')
        .upsert({
          building_id: building.id,
          ...unit,
        }, { onConflict: 'building_id,unit_number' });

      if (unitError) {
        console.error(`   ❌ Unit ${unit.unit_number}:`, unitError.message);
      } else {
        console.log(`   ✅ Unit: ${unit.unit_number} - ${unit.type} (${unit.rent_yearly.toLocaleString()} AED/yr)`);
      }
    }
  }

  console.log('\n🎉 Seed complete!');
  console.log('\nDemo buildings:');
  console.log('  B12 - Max (+971 58 919 5089) - Khalifa City A - 3 units available');
  console.log('  C-14 - Wilma (+971 52 625 2152) - Al Reem Island - 2 available, 1 occupied');
  console.log('  TOWER 3 - Rajah (+971 55 777 5798) - Al Raha Gardens - 3 available, 1 occupied');
}

seed().catch(console.error);