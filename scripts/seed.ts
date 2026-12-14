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
    phone_number: '+971 52 919 5089',
    area: 'Dubai Marina',
    city: 'Dubai',
    lat: 25.0754,
    lng: 55.1409,
    photo_url: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80',
    // Amenity & public-area photos: gym, pool, lobby, parking
    photos: [
      'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=1200&q=80',
    ],
    pm_name: 'Max',
    pm_company: 'Demo Property Management',
    amenities: ['Pool', 'Gym', 'Parking', 'Pet Friendly', '24/7 Security', 'Elevator'],
    building_rules: 'No smoking in common areas. Pets allowed with 2000 AED deposit. Quiet hours 10 PM - 7 AM.',
    units: [
      {
        unit_number: '402',
        type: '1 Bed',
        rent_yearly: 65000,
        available_from: '2027-01-15',
        cheques: '4',
        furnishing: 'Unfurnished',
        size_sqft: 850,
        floor: 4,
        photos: [
          'https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1556909212-d5b604d0c90d?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1560185893-a55cbc8c57e8?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&w=1200&q=80',
        ],
        floor_plan_url: null,
        status: 'Available',
        description: 'Bright 1-bedroom with balcony, modern kitchen, built-in wardrobes, sea view.',
      },
      {
        unit_number: '701',
        type: '2 Bed',
        rent_yearly: 95000,
        available_from: '2027-02-01',
        cheques: '2',
        furnishing: 'Furnished',
        size_sqft: 1200,
        floor: 7,
        photos: [
          'https://images.unsplash.com/photo-1567767292278-a4f21aa2d36e?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1615874959474-d609969a20ed?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=1200&q=80',
        ],
        floor_plan_url: null,
        status: 'Available',
        description: 'Spacious 2-bed fully furnished, marble floors, designer kitchen, marina view.',
      },
      {
        unit_number: '105',
        type: 'Studio',
        rent_yearly: 42000,
        available_from: '2027-01-20',
        cheques: '4',
        furnishing: 'Unfurnished',
        size_sqft: 500,
        floor: 1,
        photos: [
          'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1600489000022-c2086d79f9d4?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&w=1200&q=80',
        ],
        floor_plan_url: null,
        status: 'Available',
        description: 'Efficient studio layout, high ceilings, large window, parking included.',
      },
    ],
  },
  {
    building_number: 'C-14',
    building_name: 'Marina Heights Apartments',
    makani_number: '67890',
    phone_number: '+971 52 625 2152',
    area: 'Business Bay',
    city: 'Dubai',
    lat: 25.1872,
    lng: 55.2744,
    photo_url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
    // Amenity & public-area photos: gym, pool, lobby, parking, spa
    photos: [
      'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1552733407-5d5c46c3bb3b?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80',
    ],
    pm_name: 'Wilma',
    pm_company: 'Demo Property Management',
    amenities: ['Pool', 'Gym', 'Parking', 'Concierge', 'WiFi', 'Elevator'],
    building_rules: 'No pets. No smoking. Guest parking limited to 2 hours.',
    units: [
      {
        unit_number: '1203',
        type: '2 Bed',
        rent_yearly: 110000,
        available_from: '2027-01-10',
        cheques: '1',
        furnishing: 'Unfurnished',
        size_sqft: 1350,
        floor: 12,
        photos: [
          'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1560185893-a55cbc8c57e8?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&w=1200&q=80',
        ],
        floor_plan_url: null,
        status: 'Available',
        description: 'Premium 2-bed with maid room, floor-to-ceiling windows, marina view.',
      },
      {
        unit_number: '506',
        type: '1 Bed',
        rent_yearly: 72000,
        available_from: '2027-02-15',
        cheques: '4',
        furnishing: 'Furnished',
        size_sqft: 900,
        floor: 5,
        photos: [
          'https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1556909212-d5b604d0c90d?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1615874959474-d609969a20ed?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=1200&q=80',
        ],
        floor_plan_url: null,
        status: 'Available',
        description: 'Modern 1-bed fully furnished, smart home features, balcony.',
      },
      {
        unit_number: '201',
        type: '1 Bed',
        rent_yearly: 68000,
        available_from: '2027-03-01',
        cheques: '2',
        furnishing: 'Unfurnished',
        size_sqft: 800,
        floor: 2,
        photos: [
          'https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&w=1200&q=80',
        ],
        floor_plan_url: null,
        status: 'Occupied',
        description: 'Currently occupied.',
      },
    ],
  },
  {
    building_number: 'TOWER 3',
    building_name: 'Raha Gardens Tower',
    makani_number: '11223',
    phone_number: '+971 55 777 5798',
    area: 'Jumeirah Village Circle',
    city: 'Dubai',
    lat: 25.0333,
    lng: 55.1667,
    photo_url: 'https://images.unsplash.com/photo-1460317442991-0ec209397118?auto=format&fit=crop&w=1200&q=80',
    // Amenity & public-area photos: gym, pool, lobby, parking, spa
    photos: [
      'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1572331165267-854da2b10ccc?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1200&q=80',
    ],
    pm_name: 'Rajah',
    pm_company: 'Demo Property Management',
    amenities: ['Pool', 'Gym', 'Parking', 'Pet Friendly', '24/7 Security', 'Elevator', 'Playground'],
    building_rules: 'Family building. Pets welcome. BBQ on balconies not permitted.',
    units: [
      {
        unit_number: '301',
        type: '3 Bed',
        rent_yearly: 140000,
        available_from: '2027-04-01',
        cheques: '4',
        furnishing: 'Unfurnished',
        size_sqft: 1800,
        floor: 3,
        photos: [
          'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1556909212-d5b604d0c90d?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1560185893-a55cbc8c57e8?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1615874959474-d609969a20ed?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&w=1200&q=80',
        ],
        floor_plan_url: null,
        status: 'Occupied',
        description: 'Large family unit, currently occupied.',
      },
      {
        unit_number: '302',
        type: '2 Bed',
        rent_yearly: 105000,
        available_from: '2027-02-01',
        cheques: '2',
        furnishing: 'Furnished',
        size_sqft: 1250,
        floor: 3,
        photos: [
          'https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1615874959474-d609969a20ed?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=1200&q=80',
        ],
        floor_plan_url: null,
        status: 'Available',
        description: 'Bright 2-bed with kitchenette, balcony, and community access.',
      },
      {
        unit_number: '303',
        type: '3 Bed',
        rent_yearly: 135000,
        available_from: '2027-03-15',
        cheques: '4',
        furnishing: 'Unfurnished',
        size_sqft: 1700,
        floor: 4,
        photos: [
          'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1560185893-a55cbc8c57e8?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1615874959474-d609969a20ed?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&w=1200&q=80',
        ],
        floor_plan_url: null,
        status: 'Available',
        description: 'Spacious 3-bed family home with maid room and parking.',
      },
      {
        unit_number: '304',
        type: 'Studio',
        rent_yearly: 55000,
        available_from: '2027-02-20',
        cheques: '4',
        furnishing: 'Unfurnished',
        size_sqft: 550,
        floor: 1,
        photos: [
          'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1600489000022-c2086d79f9d4?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&w=1200&q=80',
        ],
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
    // Production domain for QR codes (local URLs would be useless on the live site).
    const appUrl = process.env.NEXT_PUBLIC_APP_URL && process.env.NEXT_PUBLIC_APP_URL !== 'http://localhost:3000'
      ? process.env.NEXT_PUBLIC_APP_URL
      : 'https://onmynumber.com';

    const qrUrl = `${appUrl}/b/${phoneNormalized}`;
    console.log(`   🔗 QR: ${qrUrl}`);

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
          tower_name: (unit as any).tower_name || buildingFields.building_name,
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
  console.log('  B12 - Max (+971 52 919 5089) - Dubai Marina - 3 units available');
  console.log('  C-14 - Wilma (+971 52 625 2152) - Business Bay - 2 available, 1 occupied');
  console.log('  TOWER 3 - Rajah (+971 55 777 5798) - Jumeirah Village Circle - 3 available, 1 occupied');
}

seed().catch(console.error);