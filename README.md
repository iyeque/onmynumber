# OnMyNumber

Type the number on the building. OnMyNumber is a building-centric rental classified for the UAE: a tenant types a building number, Makani number, or phone number into a web app and sees **only the real available rentals in that building**, listed directly by the building's verified Property Manager / Owner.

No brokers, no duplicate listings. One building = one number = one verified page.

## MVP scope

- **4 public pages + hidden admin**
  1. `/` — Home / search (building number, Makani, phone, or location within 150m)
  2. `/b/[building_number]` — Building page with available units only
  3. `/b/[building_number]/[unit_number]` — Unit detail
  4. `/inquiry?building=...&unit=...` — Progressive inquiry form that opens WhatsApp with a pre-filled, qualified message
  - `/admin` — PM admin: add/edit buildings, add/edit units, toggle availability, view leads, update timestamp
- **No login for tenants.** Login only for PM/Owner admin via email OTP.
- **PWA-first**: manifest, service worker, installable on iOS Safari and Android Chrome.
- **No payment, booking, mortgage calculator, AI chat, broker accounts, comments, or reviews** for MVP.

## Tech stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS
- Supabase (Postgres, Auth/OTP, Storage)
- `qrcode` for building QR codes
- No backend framework beyond Next route handlers

## Data model

**buildings** — id, building_number (unique), building_name, makani_number, phone_number, phone_number_normalized (search key), area, city, lat/lng, photo_url, amenities[], building_rules, pm_name, pm_company, pm_whatsapp, is_verified, qr_code_url, last_updated, created_at.

**units** — id, building_id FK, unit_number, type, rent_yearly, available_from, cheques, furnishing, size_sqft, floor, photos[], floor_plan_url, status (Available/Reserved/Occupied), description, created_at/updated_at. Unique (building_id, unit_number).

**leads** — id, building_id, unit_id (nullable for waitlist), name, phone, move_in_date, budget, cheques_preferred, furnishing_preferred, occupants, viewing, message, whatsapp_sent, created_at.

**admin_otps** — id, email, code, expires_at, created_at.

## Getting started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Create a Supabase project**
   - Supabase → New project → copy Project URL and anon key to `.env.local`.
   - Run `supabase/schema.sql` in the SQL Editor (or `supabase db push`).
   - Create a service role key and put it in `.env.local` as `SUPABASE_SERVICE_ROLE_KEY` (needed for the seed/admin scripts; the web app only needs the anon key because RLS allows public reads/leads insert).

3. **Environment**
   ```bash
   cp .env.example .env.local
   ```
   Fill in:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_APP_URL` (e.g. `http://localhost:3000`)

4. **Seed demo buildings** (3 Abu Dhabi buildings: B12, C-14, TOWER 3)
   ```bash
   npm run db:seed
   ```

5. **Run**
   ```bash
   npm run dev
   # http://localhost:3000
   ```

## Demo buildings (seed)

| Building | Area | Makani | Phone | PM | Units |
|---|---|---|---|---|---|
| B12 | Khalifa City A | 12345 | +971 58 919 5089 | Max | 3 available |
| C-14 | Al Reem Island | 67890 | +971 52 625 2152 | Wilma | 2 available, 1 occupied |
| TOWER 3 | Al Raha Gardens | 11223 | +971 55 777 5798 | Rajah | 3 available, 1 occupied |

## Search behavior

Input is normalized (strip spaces/dashes/`+971`/`971`/leading `0`). Match order:

1. `building_number` exact (case-insensitive)
2. `makani_number` exact
3. `phone_number` normalized
4. `building_name` fuzzy (`ILIKE`)

- 1 match → redirect to `/b/[building_number]`
- Multiple → `/search?q=...` list
- 0 → empty state with "Notify Me When Added" and "Suggest This Building"

## Inquiry flow

`/inquiry?building=B12&unit=402` asks, in order: name, phone, move-in, budget, cheques, furnishing, occupants, viewing, optional message. On submit it saves a lead and opens `https://wa.me/[building_phone]?text=[encoded qualified message]`. Waitlist flow passes `waitlist=true` and omits the unit.

## Admin

`/admin` uses a simple email OTP (the OTP is logged to the console in MVP; replace with an email provider before production). It manages buildings, units, status toggles, leads, and a "Update Timestamp" button. All admin APIs use the service role key; do not expose it to the client.

## QR codes

The seed generates a QR per building encoding `https://onmynumber.com/b/[building_number]`. Regenerate with `npm run qr:generate`. The building page shows the QR and a copy-link button.

## Legal note

This MVP is a **classifieds/business-listing** product. Before launching with real listings or calling it a real estate portal, verify DLD/RERA requirements and the broker/agency rules. The meeting minutes flag DLD licensing, the classifieds positioning, and the annual-per-building fee model as open items. Do not scrape or copy listings without authorization; seed data is demo-only.

## Success criteria (from the brief)

- Type `B12` and reach the building page in <3 taps.
- "Use My Location" finds the building within 150m (falls back to nearest 3 within 2km).
- Building → Unit → Inquiry → WhatsApp in <60 seconds.
- PM can update availability in <30 seconds from admin.

## Next steps before real launch

- Replace console OTP with an email/SMS provider and rate-limit `/api/auth/send-otp`.
- Add image upload (Supabase Storage) and replace comma-separated URL inputs.
- Add a proper claim/verification flow for buildings (proof of ownership/management).
- Add server-side rate limiting and abuse protection for search/leads.
- Add monitoring, backups, and analytics.
- Legal review of DLD/RERA classification and the revenue model.