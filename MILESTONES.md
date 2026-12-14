# OnMyNumber deploy milestones

## 2026-12-12 — Production baseline (pivotal)

- **Vercel:** Production — Ready (27s)
- **Commit:** `a3b9bb4` — chore: fix seed console log to reflect Dubai addresses
- **Repo/branch:** `iyeque/onmynumber` → `main`

### Included
- All demo buildings in Dubai: B12 Dubai Marina, C-14 Business Bay, TOWER 3 Jumeirah Village Circle
- B12 phone normalized to `529195089` (+971 52 919 5089)
- Building/unit lookups handle `TOWER 3` / `TOWER3` / phone forms and decode route params once (no `TOWER%25203`)
- `ImageGallery` lightbox with zoom 1x–3x, close via X / Esc / overlay
- `buildings.photos` amenity gallery + expanded multi-room unit galleries
- Seed data applied; DB matches this baseline

### Verified
- `next build` passes
- `/api/search?q=557775798` and `?q=11223` return TOWER 3
- `/api/buildings/B12` returns `529195089` / Dubai Marina

### Rollback
- Local: `git reset --hard a3b9bb4`
- Vercel: Deployments → select `a3b9bb4` → Redeploy
- Do not re-run an older seed; the DB is already at this baseline.