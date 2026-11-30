# LICH30 Soft Machine — STATUS

**Date:** 2026-11-30  
**Scope:** máy soft only — no DNS / deploy / secrets mint / GO / DEPOSIT  
**Branch:** `cursor/lich30-soft-machine-5b1d`  
**SHA:** `0d244a88607bde1d81ea9750f320bb326981bea0` (tip; feature `aaf8ccf`)

## STATUS

| Item | Result |
|------|--------|
| Soft-machine overall | **GREEN** (code ready; Founder DNS still NO-GO) |
| Hardcoded secret fallbacks removed | **DONE** |
| Minimal smoke tests | **DONE** (`npm run smoke` — 7/7) |
| fs JSON → D1 adapter prep | **DONE** (adapter + migration stub; `database_id` pending Founder) |
| DNS / deploy / GO / DEPOSIT | **NOT TOUCHED** (NO-GO) |

## Changes

1. **Secrets fail-closed**
   - `TURNSTILE_SECRET` required (no hardcoded secret fallback); POST returns 503 if missing
   - `ADMIN_SESSION_SECRET` required (no `ADMIN_PASSWORD` signing fallback)
   - `ADMIN_USERS_JSON` **or** both `ADMIN_USERNAME` + `ADMIN_PASSWORD` required (removed `changeme-in-production`)
   - Client Turnstile site key via `NEXT_PUBLIC_TURNSTILE_SITE_KEY` only

2. **Smoke**
   - `tests/smoke.test.ts` — secret scan, fs store round-trip, D1 stub fail-closed, wrangler/migration presence, health shape

3. **D1 prep**
   - `src/lib/store/{types,fs-store,d1-store,index}.ts`
   - `migrations/0001_init.sql`
   - `wrangler.jsonc` D1 binding stub with `PENDING_FOUNDER_D1_ID`
   - Runtime default remains `APPLICATION_STORE=fs-json` until Founder ID exists

## Residual Founder DNS (NO-GO)

Audit (2026-11-30, resolver `1.1.1.1`):

```
cham.omdalat.com.  IN A   → NXDOMAIN
Authority SOA: omdalat.com. (davina.ns.cloudflare.com.)
Parent NS: davina.ns.cloudflare.com. / justin.ns.cloudflare.com.
```

**Residual:** subdomain `cham.omdalat.com` is **not published** in Cloudflare DNS for `omdalat.com`. Apex/parent zone resolves NS to Cloudflare, but no A/AAAA/CNAME for `cham`.

**Founder action required (out of soft-machine scope):** create DNS record(s) for `cham.omdalat.com` → Cloudflare Pages target, then GO/DEPOSIT gates separately.

## Env checklist (Founder / ops — do not commit values)

```
ADMIN_SESSION_SECRET=
ADMIN_USERNAME=
ADMIN_PASSWORD=
# or ADMIN_USERS_JSON=[{"username":"...","password":"...","role":"super_admin"}]
TURNSTILE_SECRET=
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
APPLICATION_STORE=fs-json
# later: APPLICATION_STORE=d1 + real wrangler database_id
```
