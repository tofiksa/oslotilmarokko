-- Create avatars table
CREATE TABLE IF NOT EXISTS avatars (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  hair_style VARCHAR(50) DEFAULT 'short',
  hair_color VARCHAR(50) DEFAULT 'brown',
  skin_tone VARCHAR(50) DEFAULT 'medium',
  eye_color VARCHAR(50) DEFAULT 'brown',
  clothing VARCHAR(50) DEFAULT 'casual',
  clothing_color VARCHAR(50) DEFAULT 'blue',
  accessory VARCHAR(50) DEFAULT 'none',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add avatar_id to locations table
ALTER TABLE locations ADD COLUMN IF NOT EXISTS avatar_id INTEGER REFERENCES avatars(id);

-- Create some default family avatars
INSERT INTO avatars (name, hair_style, hair_color, skin_tone, eye_color, clothing, clothing_color, accessory) VALUES
('Dad', 'short', 'brown', 'medium', 'brown', 'casual', 'blue', 'glasses'),
('Mom', 'long', 'blonde', 'light', 'blue', 'casual', 'pink', 'none'),
('Kid 1', 'curly', 'brown', 'medium', 'green', 'hoodie', 'red', 'cap'),
('Kid 2', 'pigtails', 'blonde', 'light', 'blue', 'dress', 'purple', 'bow');
