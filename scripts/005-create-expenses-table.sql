-- Opprett tabell for reisekostnader
CREATE TABLE IF NOT EXISTS expenses (
  id SERIAL PRIMARY KEY,
  amount DECIMAL(10, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'NOK',
  category VARCHAR(50) NOT NULL,
  description TEXT,
  location VARCHAR(255),
  date DATE NOT NULL,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  avatar_id INTEGER,
  receipt_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT fk_expenses_avatar FOREIGN KEY (avatar_id) REFERENCES avatars(id) ON DELETE SET NULL
);

-- Opprett indeks for raskere søk
CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(date DESC);
CREATE INDEX IF NOT EXISTS idx_expenses_category ON expenses(category);
CREATE INDEX IF NOT EXISTS idx_expenses_avatar ON expenses(avatar_id);

-- Legg til noen eksempel-kategorier
INSERT INTO expenses (amount, category, description, location, date, avatar_id) VALUES
(850.00, 'drivstoff', 'Fylling av tank før avreise', 'Oslo', CURRENT_DATE, 1),
(45.00, 'bomavgift', 'Bomstasjon på E6', 'Gardermoen', CURRENT_DATE, 1),
(1200.00, 'hotell', 'Overnatting første natt', 'Göteborg', CURRENT_DATE, 2)
ON CONFLICT DO NOTHING;
