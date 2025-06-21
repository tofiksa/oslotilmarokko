# Familie Reisekart - Oslo til Marokko 🗺️

En interaktiv reisesporingapplikasjon for å dokumentere familiens roadtrip fra Oslo til Marokko. Appen lar deg følge reisen i sanntid, administrere familiemedlemmers avatarer, og holde oversikt over alle reisekostnader.

## 🚗 Om Applikasjonen

Dette er en fullstack webapplikasjon som lar familier:
- **Spore reiserute** med interaktivt kart og sanntidsoppdateringer
- **Administrere familiemedlemmer** med tilpassede avatarer
- **Registrere reisekostnader** med kategorisering og valutastøtte
- **Følge reisen** via en offentlig visningsside

Perfekt for familier som ønsker å dele sin reiseopplevelse med venner og familie hjemme!

## 🛠️ Teknologi

### Frontend
- **Next.js 15** - React-rammeverk med App Router
- **TypeScript** - Type-sikker JavaScript
- **Tailwind CSS** - Utility-first CSS-rammeverk
- **shadcn/ui** - Moderne UI-komponenter
- **Lucide React** - Ikoner

### Backend & Database
- **Supabase** - Backend-as-a-Service med PostgreSQL
- **PostgreSQL** - Relasjonsdatabase for data lagring
- **Server Actions** - Next.js server-side funksjoner

### Kart & Geolokasjon
- **Leaflet** - Interaktive kart
- **OpenStreetMap** - Kartdata

### Deployment
- **Vercel** - Hosting og deployment
- **Git** - Versjonskontroll

## 📋 Forutsetninger

For å kjøre applikasjonen lokalt trenger du:

### Programvare
- **Node.js** (versjon 18 eller nyere)
- **npm** eller **yarn** pakkebehandler
- **Git** for versjonskontroll

### Kontoer & Tjenester
- **Supabase konto** (gratis på [supabase.com](https://supabase.com))
- **Vercel konto** (valgfritt, for deployment)

## 🚀 Lokal Installasjon

### 1. Klon repositoriet
\`\`\`bash
git clone https://github.com/[ditt-brukernavn]/oslotilmarokko.git
cd oslotilmarokko
\`\`\`

### 2. Installer avhengigheter
\`\`\`bash
npm install
# eller
yarn install
\`\`\`

### 3. Sett opp Supabase

1. Opprett et nytt prosjekt på [supabase.com](https://supabase.com)
2. Gå til **Settings > API** og kopier:
   - Project URL
   - Anon public key
   - Service role key (for admin-funksjoner)

### 4. Konfigurer miljøvariabler

Opprett en `.env.local` fil i rotmappen:

\`\`\`env
NEXT_PUBLIC_SUPABASE_URL=din_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=din_anon_key
SUPABASE_SERVICE_ROLE_KEY=din_service_role_key
\`\`\`

### 5. Sett opp databasen

Kjør SQL-scriptene i riktig rekkefølge i Supabase SQL Editor:

\`\`\`sql
-- 1. Opprett hovedtabeller
-- Kjør scripts/001-create-tables.sql

-- 2. Opprett avatar-tabeller  
-- Kjør scripts/002-create-avatars.sql

-- 3. Legg til norske avatarer
-- Kjør scripts/003-update-norwegian-avatars.sql

-- 4. Legg til familiemedlemmer
-- Kjør scripts/004-update-family-avatars.sql

-- 5. Opprett kostnadstabell
-- Kjør scripts/005-create-expenses-table.sql
\`\`\`

### 6. Start utviklingsserveren

\`\`\`bash
npm run dev
# eller
yarn dev
\`\`\`

Åpne [http://localhost:3000](http://localhost:3000) i nettleseren din.

## 📱 Funksjoner

### 🗺️ Interaktivt Kart
- Sanntids posisjonssporing
- Historisk reiserute
- Tilpassede avatar-markører
- Zoom og panorering

### 👥 Avatar-system
- 5 familiemedlemmer: Pappa, Mamma, Esma, Josef, Nora
- Tilpassbare utseender
- Fargekodede kart-markører

### 💰 Kostnadssporing
- Kategoriserte utgifter (drivstoff, hotell, mat, etc.)
- Flervalguta støtte (NOK, EUR, USD, etc.)
- Totaloversikt og statistikk
- Kvitteringsvedlegg (kommende)

### 📱 Responsivt Design
- Mobiloptimalisert
- Touch-vennlig navigasjon
- Offline-støtte (kommende)

## 🌐 Deployment

### Automatisk Deployment med Vercel

1. Push koden til GitHub
2. Koble GitHub-repo til Vercel
3. Legg til miljøvariabler i Vercel dashboard
4. Deploy automatisk ved hver push

### Manuell Deployment

\`\`\`bash
npm run build
npm start
\`\`\`

## 🤝 Bidrag

Ønsker du å bidra til prosjektet?

1. Fork repositoriet
2. Opprett en feature branch (`git checkout -b feature/ny-funksjon`)
3. Commit endringene (`git commit -am 'Legg til ny funksjon'`)
4. Push til branchen (`git push origin feature/ny-funksjon`)
5. Opprett en Pull Request

## 📄 Lisens

Dette prosjektet er lisensiert under MIT-lisensen. Se `LICENSE` filen for detaljer.

## 🆘 Support

Har du spørsmål eller problemer?

- Opprett en [Issue](https://github.com/[ditt-brukernavn]/oslotilmarokko/issues)
- Kontakt utviklerne via [v0.dev](https://v0.dev)

## 🎯 Fremtidige Funksjoner

- [ ] Kvitteringsopplasting med kamera
- [ ] Automatisk valutakonvertering
- [ ] Budsjettfunksjon med varsler
- [ ] Kostnadsdeling mellom familiemedlemmer
- [ ] PDF-eksport av reiserapport
- [ ] PWA-støtte for offline bruk
- [ ] Push-notifikasjoner
- [ ] Værdata integrasjon
- [ ] Sosial deling av reiseoppdateringer

---

**God reise! 🚗✈️🏖️**

*Bygget med ❤️ av familien for familien*
