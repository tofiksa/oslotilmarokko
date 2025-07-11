-- Create journeys table
CREATE TABLE IF NOT EXISTS journeys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  start_location VARCHAR(255),
  end_location VARCHAR(255),
  description TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add journey_id to locations
ALTER TABLE locations ADD COLUMN IF NOT EXISTS journey_id UUID;
ALTER TABLE locations ADD CONSTRAINT fk_locations_journey FOREIGN KEY (journey_id) REFERENCES journeys(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_locations_journey_id ON locations(journey_id);

-- Add journey_id to avatars (if avatars are journey-specific)
ALTER TABLE avatars ADD COLUMN IF NOT EXISTS journey_id UUID;
ALTER TABLE avatars ADD CONSTRAINT fk_avatars_journey FOREIGN KEY (journey_id) REFERENCES journeys(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_avatars_journey_id ON avatars(journey_id);

-- Add journey_id to expenses
ALTER TABLE expenses ADD COLUMN IF NOT EXISTS journey_id UUID;
ALTER TABLE expenses ADD CONSTRAINT fk_expenses_journey FOREIGN KEY (journey_id) REFERENCES journeys(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_expenses_journey_id ON expenses(journey_id);

-- Example journeys
INSERT INTO journeys (id, name, slug, start_location, end_location, description)
VALUES
  (gen_random_uuid(), 'Oslo til Marokko', 'oslo-marokko', 'Oslo, Norge', 'Marrakech, Marokko', 'Familietur fra Norge til Marokko'),
  (gen_random_uuid(), 'Marokko til Norge', 'marokko-norge', 'Marrakech, Marokko', 'Oslo, Norge', 'Retur fra Marokko til Norge')
ON CONFLICT (slug) DO NOTHING; 