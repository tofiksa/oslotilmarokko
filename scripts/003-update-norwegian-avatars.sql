-- Update existing avatars with Norwegian names
UPDATE avatars SET name = 'Pappa' WHERE name = 'Dad';
UPDATE avatars SET name = 'Mamma' WHERE name = 'Mom';
UPDATE avatars SET name = 'Barn 1' WHERE name = 'Kid 1';
UPDATE avatars SET name = 'Barn 2' WHERE name = 'Kid 2';

-- Insert Norwegian default avatars if none exist
INSERT INTO avatars (name, hair_style, hair_color, skin_tone, eye_color, clothing, clothing_color, accessory) 
SELECT 'Pappa', 'short', 'brown', 'medium', 'brown', 'casual', 'blue', 'glasses'
WHERE NOT EXISTS (SELECT 1 FROM avatars WHERE name = 'Pappa');

INSERT INTO avatars (name, hair_style, hair_color, skin_tone, eye_color, clothing, clothing_color, accessory) 
SELECT 'Mamma', 'long', 'blonde', 'light', 'blue', 'casual', 'pink', 'none'
WHERE NOT EXISTS (SELECT 1 FROM avatars WHERE name = 'Mamma');

INSERT INTO avatars (name, hair_style, hair_color, skin_tone, eye_color, clothing, clothing_color, accessory) 
SELECT 'Barn 1', 'curly', 'brown', 'medium', 'green', 'hoodie', 'red', 'cap'
WHERE NOT EXISTS (SELECT 1 FROM avatars WHERE name = 'Barn 1');

INSERT INTO avatars (name, hair_style, hair_color, skin_tone, eye_color, clothing, clothing_color, accessory) 
SELECT 'Barn 2', 'pigtails', 'blonde', 'light', 'blue', 'dress', 'purple', 'bow'
WHERE NOT EXISTS (SELECT 1 FROM avatars WHERE name = 'Barn 2');
