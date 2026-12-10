export type Building = {
  id: string;
  building_number: string;
  building_name: string;
  makani_number: string;
  phone_number: string;
  area: string;
  city: string;
  lat: number;
  lng: number;
  photo_url: string | null;
  amenities: string[];
  building_rules: string | null;
  pm_name: string;
  pm_company: string;
  pm_whatsapp: string | null;
  is_verified: boolean;
  qr_code_url: string | null;
  last_updated: string;
  created_at: string;
};

export type Unit = {
  id: string;
  building_id: string;
  unit_number: string;
  type: string;
  rent_yearly: number;
  available_from: string;
  cheques: string;
  furnishing: 'Unfurnished' | 'Furnished';
  size_sqft: number;
  floor: number;
  photos: string[];
  floor_plan_url: string | null;
  status: 'Available' | 'Reserved' | 'Occupied';
  description: string | null;
  created_at: string;
  updated_at: string;
};

export type Lead = {
  id: string;
  building_id: string;
  unit_id: string | null;
  name: string;
  phone: string;
  move_in_date: string;
  budget: string;
  cheques_preferred: string;
  furnishing_preferred: string;
  message: string | null;
  created_at: string;
  whatsapp_sent: boolean;
};

export type SearchResult = {
  building: Building;
  available_count: number;
};

export type UnitWithBuilding = Unit & {
  building: Building;
};

export type BuildingWithUnits = Building & {
  units: Unit[];
};

export type AdminUser = {
  id: string;
  email: string;
  building_id: string | null;
  created_at: string;
};