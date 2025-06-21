-- Slett eksisterende avatarer for å starte på nytt
DELETE FROM avatars;

-- Legg til de fem familiemedlemmene
INSERT INTO avatars (name, hair_style, hair_color, skin_tone, eye_color, clothing, clothing_color, accessory) VALUES
-- Pappa
('Pappa', 'short', 'brown', 'medium', 'brown', 'casual', 'blue', 'glasses'),

-- Mamma  
('Mamma', 'long', 'blonde', 'light', 'blue', 'dress', 'pink', 'earrings'),

-- Esma (jente)
('Esma', 'pigtails', 'brown', 'medium', 'green', 'dress', 'purple', 'bow'),

-- Josef (gutt)
('Josef', 'curly', 'brown', 'medium', 'brown', 'hoodie', 'red', 'cap'),

-- Nora (jente)
('Nora', 'ponytail', 'blonde', 'light', 'blue', 'tshirt', 'yellow', 'none');
