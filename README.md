# Oslo til Marokko – Oppsettsguide

Denne README beskriver forutsetningene og stegene du trenger for å bygge din egen applikasjon basert på dette prosjektet, samt hvordan du kjører den lokalt og på en ekstern server.

## Forutsetninger
- Node.js 18.17+ (anbefalt Node 20 LTS) og npm 10+
- Git
- Supabase-prosjekt med Postgres (gratis-nivå fungerer fint)
- Tilgang til `psql` eller Supabase SQL Editor for å kjøre migrasjonene i `scripts/`
- Valgfritt: OpenSSL eller Node for å generere sikre hemmeligheter

## Hurtigstart (lokalt)
1) Klon repoet  
`git clone <din-fork-eller-url> && cd oslotilmarokko`

2) Installer avhengigheter  
`npm install`

3) Kopier miljøfil og fyll inn verdier  
`cp env.template .env.local`  
Oppdater alle felter (se egen seksjon under).

4) Kjør database-migrasjoner mot Supabase-prosjektet ditt  
Se «Migrasjoner» nedenfor for rekkefølge og kommandoer.

5) Start utviklingsserver  
`npm run dev`  
Appen kjører normalt på http://localhost:3000.

## Miljøvariabler (fra `env.template`)
- `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Supabase-prosjektets URL og anon key (fås fra Supabase Dashboard → Project Settings → API).
- `AUTH_PASSWORD`: Passordet som beskytter appen. Bruk et sterkt, unikt passord.
- `JWT_SECRET`: Hemmelig nøkkel for signering av tokens. Generer med f.eks. `openssl rand -base64 32`.
- `NOMINATIM_USER_AGENT`: Identifikator for geokoding (f.eks. `oslotilmarokko/1.0`).
- `NEXT_PUBLIC_VERCEL_ANALYTICS_ID`: Valgfri, kun om du bruker Vercel Analytics.
- Sett `NODE_ENV=production` i produksjon.

Legg verdiene i `.env.local` (lokalt) og i miljøoppsettet til hostingen din (produksjon). Ikke commit hemmeligheter.

## Supabase-oppsett
1) Opprett et nytt Supabase-prosjekt.  
2) Kopier `SUPABASE_URL` og `ANON_KEY` fra Project Settings → API.  
3) Kjør SQL-migrasjonene i denne rekkefølgen (via Supabase SQL Editor eller `psql`):
   - `scripts/001-create-tables.sql`
   - `scripts/002-create-avatars.sql`
   - `scripts/003-update-norwegian-avatars.sql`
   - `scripts/004-update-family-avatars.sql`
   - `scripts/005-create-expenses-table.sql`
   - `scripts/005-create-expenses-table-fixed.sql`
   - `scripts/006-enable-rls-security.sql`
   - `scripts/007-setup-image-storage.sql`
   - `scripts/008-create-journeys-table.sql`

   Eksempel med `psql` (erstatt URL og cred):  
   `psql "$SUPABASE_DB_URL" -f scripts/001-create-tables.sql`

4) Bekreft at RLS og policies ble opprettet (via Supabase Dashboard → Table editor → Policies).

## Kjøre lokalt (detaljert)
- Utvikling: `npm run dev`
- Lint (anbefalt før PR/deploy): `npm run lint`
- Bygg-verifisering: `npm run build`

Pålogging: Appen bruker `AUTH_PASSWORD` for autentisering. Sett et sterkt passord i `.env.local` før du starter.

## Bygge og kjøre i produksjon (self-host)
1) Installer avhengigheter og bygg:  
   `npm install`  
   `npm run build`
2) Start produksjonsserver:  
   `NODE_ENV=production npm run start`  
3) Kjør bak en reverse proxy (Nginx/Caddy) med HTTPS aktivert.  
4) Sørg for at alle miljøvariabler er satt i serverens miljø (ikke i repo).

Prosess manager-anbefaling: `pm2 start "npm run start" --name oslotilmarokko`

## Deploy til Vercel (alternativ)
1) Importer repoet i Vercel.  
2) Sett miljøvariabler i «Project Settings → Environment Variables».  
3) Vercel bygger automatisk via `npm run build`.  
4) Legg til nødvendige header- og sikkerhetsinnstillinger i prosjektet hvis du bruker egendefinert domene (HTTPS er på som standard).

## Sikkerhetsnotater
- Bruk sterke verdier for `AUTH_PASSWORD` og `JWT_SECRET` (ikke gjenbruk passord).  
- Del aldri `JWT_SECRET` eller andre hemmeligheter.  
- Hold `NEXT_PUBLIC_*` fri for sensitive data – de sendes til klienten.  
- Aktiver HTTPS i alle miljøer.  
- Roter nøkler hvis de kan ha blitt eksponert.

## Feilsøking
- «Port already in use»: Stopp prosessen på port 3000 eller start med `PORT=4000 npm run dev`.
- «Unauthorized» i appen: Sjekk at `AUTH_PASSWORD` i `.env.local` matcher det du bruker ved innlogging.
- Migrasjoner feiler: Verifiser rekkefølgen og at du peker mot riktig database-URL/API-nøkkel i Supabase.

