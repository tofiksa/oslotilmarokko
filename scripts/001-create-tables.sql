-- Create locations table to store GPS coordinates and travel updates
CREATE TABLE IF NOT EXISTS locations (
  id SERIAL PRIMARY KEY,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  city VARCHAR(100),
  country VARCHAR(100),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create an index for faster queries by timestamp
CREATE INDEX IF NOT EXISTS idx_locations_timestamp ON locations(timestamp DESC);

-- Insert starting location (Oslo, Norway)
INSERT INTO locations (latitude, longitude, city, country, notes) 
VALUES (59.9139, 10.7522, 'Oslo', 'Norway', 'Starting our amazing journey to Morocco!');
