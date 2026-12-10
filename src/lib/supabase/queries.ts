import { createClient } from './server';
import type { Building, Unit, Lead, SearchResult, UnitWithBuilding, BuildingWithUnits } from './types';
import { normalizePhone, normalizeBuildingNumber, haversineDistance, normalizeSearchInput } from '@/lib/utils';

export async function searchBuildings(query: string): Promise<SearchResult[]> {
  const supabase = createClient();
  const normalized = normalizeSearchInput(query);
  const normalizedPhone = normalizePhone(query);

  // Try exact building_number match first
  const { data: exactMatch } = await supabase
    .from('buildings')
    .select('*, units!inner(status)')
    .eq('building_number', normalized.toUpperCase())
    .eq('units.status', 'Available')
    .limit(1);

  if (exactMatch && exactMatch.length > 0) {
    return exactMatch.map((b: any) => ({
      building: b,
      available_count: b.units?.length || 0,
    }));
  }

  // Try makani_number
  const { data: makaniMatch } = await supabase
    .from('buildings')
    .select('*, units!inner(status)')
    .eq('makani_number', normalized)
    .eq('units.status', 'Available');

  if (makaniMatch && makaniMatch.length > 0) {
    return makaniMatch.map((b: any) => ({
      building: b,
      available_count: b.units?.length || 0,
    }));
  }

  // Try phone_number (normalized)
  const { data: phoneMatch } = await supabase
    .from('buildings')
    .select('*, units!inner(status)')
    .eq('phone_number_normalized', normalizedPhone)
    .eq('units.status', 'Available');

  if (phoneMatch && phoneMatch.length > 0) {
    return phoneMatch.map((b: any) => ({
      building: b,
      available_count: b.units?.length || 0,
    }));
  }

  // Fuzzy building_name search
  const { data: nameMatch } = await supabase
    .from('buildings')
    .select('*, units!inner(status)')
    .ilike('building_name', `%${normalized}%`)
    .eq('units.status', 'Available')
    .limit(10);

  if (nameMatch && nameMatch.length > 0) {
    return nameMatch.map((b: any) => ({
      building: b,
      available_count: b.units?.length || 0,
    }));
  }

  return [];
}

export async function findNearbyBuildings(lat: number, lng: number, radiusMeters = 150): Promise<SearchResult[]> {
  const supabase = createClient();
  const { data: buildings } = await supabase
    .from('buildings')
    .select('*, units!inner(status)')
    .eq('units.status', 'Available')
    .not('lat', 'is', null)
    .not('lng', 'is', null);

  if (!buildings) return [];

  const nearby = buildings
    .map((b: any) => ({
      building: b,
      available_count: b.units?.length || 0,
      distance: haversineDistance(lat, lng, b.lat, b.lng),
    }))
    .filter((b) => b.distance <= radiusMeters)
    .sort((a, b) => a.distance - b.distance);

  return nearby;
}

export async function getBuildingByNumber(buildingNumber: string): Promise<BuildingWithUnits | null> {
  const supabase = createClient();
  const normalized = normalizeBuildingNumber(buildingNumber);

  const { data: building } = await supabase
    .from('buildings')
    .select(`
      *,
      units (
        *,
        building_id
      )
    `)
    .eq('building_number', normalized)
    .single();

  if (!building) return null;

  return {
    ...building,
    units: building.units || [],
  };
}

export async function getUnitByNumber(buildingNumber: string, unitNumber: string): Promise<UnitWithBuilding | null> {
  const supabase = createClient();
  const normalizedBuilding = normalizeBuildingNumber(buildingNumber);

  const { data: unit } = await supabase
    .from('units')
    .select(`
      *,
      building:buildings(*)
    `)
    .eq('building.building_number', normalizedBuilding)
    .eq('unit_number', unitNumber)
    .single();

  return unit;
}

export async function getAvailableUnits(buildingId: string): Promise<Unit[]> {
  const supabase = createClient();
  const { data } = await supabase
    .from('units')
    .select('*')
    .eq('building_id', buildingId)
    .eq('status', 'Available')
    .order('rent_yearly', { ascending: true });

  return data || [];
}

export async function createLead(lead: Omit<Lead, 'id' | 'created_at' | 'whatsapp_sent'>): Promise<Lead | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('leads')
    .insert(lead)
    .select()
    .single();

  if (error) {
    console.error('Create lead error:', error);
    return null;
  }

  return data;
}

export async function getLeadsForBuilding(buildingId: string): Promise<Lead[]> {
  const supabase = createClient();
  const { data } = await supabase
    .from('leads')
    .select('*')
    .eq('building_id', buildingId)
    .order('created_at', { ascending: false });

  return data || [];
}

export async function updateBuildingLastUpdated(buildingId: string): Promise<void> {
  const supabase = createClient();
  await supabase
    .from('buildings')
    .update({ last_updated: new Date().toISOString() })
    .eq('id', buildingId);
}

export async function upsertUnit(unit: Partial<Unit> & { building_id: string }): Promise<Unit | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('units')
    .upsert(unit, { onConflict: 'building_id,unit_number' })
    .select()
    .single();

  if (error) {
    console.error('Upsert unit error:', error);
    return null;
  }

  await updateBuildingLastUpdated(unit.building_id);
  return data;
}

export async function deleteUnit(unitId: string, buildingId: string): Promise<boolean> {
  const supabase = createClient();
  const { error } = await supabase.from('units').delete().eq('id', unitId);

  if (!error) {
    await updateBuildingLastUpdated(buildingId);
  }

  return !error;
}