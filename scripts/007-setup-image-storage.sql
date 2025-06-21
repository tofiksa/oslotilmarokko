-- Create storage bucket for travel images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('travel-images', 'travel-images', true)
ON CONFLICT (id) DO NOTHING;

-- Set up RLS policies for the travel-images bucket
CREATE POLICY "Anyone can view travel images" ON storage.objects
FOR SELECT USING (bucket_id = 'travel-images');

CREATE POLICY "Authenticated users can upload travel images" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'travel-images' 
  AND auth.role() = 'authenticated'
);

CREATE POLICY "Authenticated users can update their travel images" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'travel-images' 
  AND auth.role() = 'authenticated'
);

CREATE POLICY "Authenticated users can delete their travel images" ON storage.objects
FOR DELETE USING (
  bucket_id = 'travel-images' 
  AND auth.role() = 'authenticated'
);

-- Add image_url column to locations table
ALTER TABLE locations 
ADD COLUMN IF NOT EXISTS image_url TEXT;

-- Add image_name column to store the original filename
ALTER TABLE locations 
ADD COLUMN IF NOT EXISTS image_name TEXT;

-- Create index for faster image queries
CREATE INDEX IF NOT EXISTS idx_locations_image_url ON locations(image_url) WHERE image_url IS NOT NULL;
