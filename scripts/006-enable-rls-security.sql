-- Enable Row Level Security on all tables
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE avatars ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;

-- Create policies for locations table
-- Allow all authenticated users to read locations (for viewing the map)
CREATE POLICY "Allow authenticated users to view locations" ON locations
    FOR SELECT USING (true);

-- Allow all authenticated users to insert locations (for adding new positions)
CREATE POLICY "Allow authenticated users to add locations" ON locations
    FOR INSERT WITH CHECK (true);

-- Allow all authenticated users to update locations
CREATE POLICY "Allow authenticated users to update locations" ON locations
    FOR UPDATE USING (true);

-- Allow all authenticated users to delete locations
CREATE POLICY "Allow authenticated users to delete locations" ON locations
    FOR DELETE USING (true);

-- Create policies for avatars table
-- Allow all authenticated users to read avatars
CREATE POLICY "Allow authenticated users to view avatars" ON avatars
    FOR SELECT USING (true);

-- Allow all authenticated users to insert avatars
CREATE POLICY "Allow authenticated users to create avatars" ON avatars
    FOR INSERT WITH CHECK (true);

-- Allow all authenticated users to update avatars
CREATE POLICY "Allow authenticated users to update avatars" ON avatars
    FOR UPDATE USING (true);

-- Allow all authenticated users to delete avatars
CREATE POLICY "Allow authenticated users to delete avatars" ON avatars
    FOR DELETE USING (true);

-- Create policies for expenses table
-- Allow all authenticated users to read expenses
CREATE POLICY "Allow authenticated users to view expenses" ON expenses
    FOR SELECT USING (true);

-- Allow all authenticated users to insert expenses
CREATE POLICY "Allow authenticated users to add expenses" ON expenses
    FOR INSERT WITH CHECK (true);

-- Allow all authenticated users to update expenses
CREATE POLICY "Allow authenticated users to update expenses" ON expenses
    FOR UPDATE USING (true);

-- Allow all authenticated users to delete expenses
CREATE POLICY "Allow authenticated users to delete expenses" ON expenses
    FOR DELETE USING (true);

-- Grant necessary permissions to authenticated role
GRANT ALL ON locations TO authenticated;
GRANT ALL ON avatars TO authenticated;
GRANT ALL ON expenses TO authenticated;

-- Grant read permissions to anonymous role (for public map viewing)
GRANT SELECT ON locations TO anon;
GRANT SELECT ON avatars TO anon;

-- Note: Since this is a family travel app, we're allowing all authenticated users
-- to perform all operations. In a multi-tenant app, you would want more restrictive policies
-- based on user ownership or team membership.
