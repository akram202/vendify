/*
  # Create product-media storage bucket

  1. New Storage Bucket
    - `product-media` bucket for storing product images and videos
    - Public access enabled for product media viewing
    - File size limit of 50MB per file
    - Allowed file types: images and videos

  2. Security
    - Enable RLS on storage.objects
    - Add policy for authenticated users to upload their own files
    - Add policy for public read access to all files
    - Add policy for users to delete their own files

  3. Configuration
    - Set appropriate MIME type restrictions
    - Configure public URL access
*/

-- Create the product-media bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'product-media',
  'product-media',
  true,
  52428800, -- 50MB in bytes
  ARRAY[
    'image/jpeg',
    'image/jpg', 
    'image/png',
    'image/webp',
    'image/gif',
    'video/mp4',
    'video/webm',
    'video/quicktime',
    'video/x-msvideo'
  ]
)
ON CONFLICT (id) DO NOTHING;

-- Enable RLS on storage.objects if not already enabled
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Policy for authenticated users to upload files to product-media bucket
CREATE POLICY "Authenticated users can upload to product-media"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'product-media');

-- Policy for public read access to product-media files
CREATE POLICY "Public read access for product-media"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'product-media');

-- Policy for users to delete their own files
CREATE POLICY "Users can delete own files from product-media"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'product-media' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Policy for users to update their own files
CREATE POLICY "Users can update own files in product-media"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'product-media' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);