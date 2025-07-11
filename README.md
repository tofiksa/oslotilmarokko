## Funksjoner

\`\`\`markdown
## 📱 Progressive Web App (PWA)

Appen kan installeres som en native app på telefonen din:

### iOS (iPhone/iPad)
1. Åpne appen i Safari
2. Trykk på "Del"-knappen (firkant med pil opp)
3. Velg "Legg til på hjemskjerm"
4. Trykk "Legg til"

### Android
1. Åpne appen i Chrome
2. Trykk på "Installer app"-banneret som vises
3. Eller: Trykk på meny (tre prikker) → "Installer app"

### Desktop (Chrome/Edge)
1. Åpne appen i nettleseren
2. Trykk på install-ikonet i adresselinjen
3. Eller: Meny → "Installer Oslo til Marokko..."

### PWA-funksjoner
- ✅ **Offline-tilgang** - Fungerer uten internett
- ✅ **Push-varsler** - Få beskjed om oppdateringer
- ✅ **Hjemskjerm-ikon** - Rask tilgang som native app
- ✅ **Fullskjerm-modus** - Ingen nettleser-UI
- ✅ **Hurtigsnarveier** - Direkte til kostnader og admin

## Adding a New Journey

**If you haven't already, run the migration script:**

```sh
psql < scripts/008-create-journeys-table.sql
```

This will create the `journeys` table and add the necessary `journey_id` columns to other tables.

### 1. Add the journey to the database

You can insert a new journey using SQL or the Supabase dashboard:

```sql
INSERT INTO journeys (name, slug, start_location, end_location, description)
VALUES ('New Adventure', 'new-adventure', 'Start City', 'End City', 'Description of the journey');
```
- The `slug` should be unique and URL-friendly.
- The `id` will be generated automatically (UUID).
- **Tip:** In the Supabase dashboard, go to the `journeys` table and use the "Insert Row" button for a user-friendly interface.

### 2. Assign data to the journey
- When adding locations, avatars, or expenses, set the `journey_id` field to the ID of the journey you want them to belong to.
- **How to find the journey ID:**
  - After inserting, you can run:
    ```sql
    SELECT id, name, slug FROM journeys;
    ```
  - Or view the `id` column in the Supabase dashboard under the `journeys` table.
- The UI will automatically filter and display data for the selected journey.

### 3. Using the UI
- The journey selector in the header will show all journeys from the database.
- Select the desired journey to view or add data for that trip.

### 4. (Optional) Migrate existing data
- If you have existing locations, avatars, or expenses, you can update them to reference a journey:

```sql
UPDATE locations SET journey_id = (SELECT id FROM journeys WHERE slug = 'oslo-marokko') WHERE journey_id IS NULL;
UPDATE avatars SET journey_id = (SELECT id FROM journeys WHERE slug = 'oslo-marokko') WHERE journey_id IS NULL;
UPDATE expenses SET journey_id = (SELECT id FROM journeys WHERE slug = 'oslo-marokko') WHERE journey_id IS NULL;
```
- **Tip:** You can do this in the SQL editor or with the Supabase dashboard's table editor for a no-code approach.
