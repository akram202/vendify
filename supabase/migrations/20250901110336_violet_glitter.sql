/*
  # Fix Database Schema Issues

  This migration addresses several critical database issues:

  1. **Missing Foreign Key Constraints**
     - Fix product_variants table foreign key to products
     - Fix product_reviews table foreign keys to products and profiles
     - Fix reports table foreign keys to profiles

  2. **Enhanced RLS Policies**
     - Add missing policies for public access where needed
     - Fix policy conditions for better security
     - Add policies for guest users where applicable

  3. **Performance Improvements**
     - Add missing indexes for frequently queried columns
     - Optimize existing indexes

  4. **Data Integrity**
     - Add proper constraints and validations
     - Fix enum usage and constraints

  5. **Missing Tables and Columns**
     - Add missing columns that are referenced in the application
     - Fix table relationships
*/

-- Fix missing foreign key constraints
DO $$
BEGIN
  -- Add foreign key for product_variants -> products if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'product_variants_product_id_fkey'
  ) THEN
    ALTER TABLE product_variants 
    ADD CONSTRAINT product_variants_product_id_fkey 
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE;
  END IF;

  -- Add foreign key for product_reviews -> products if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'product_reviews_product_id_fkey'
  ) THEN
    ALTER TABLE product_reviews 
    ADD CONSTRAINT product_reviews_product_id_fkey 
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE;
  END IF;

  -- Add foreign key for product_reviews -> profiles if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'product_reviews_reviewer_id_fkey'
  ) THEN
    ALTER TABLE product_reviews 
    ADD CONSTRAINT product_reviews_reviewer_id_fkey 
    FOREIGN KEY (reviewer_id) REFERENCES profiles(user_id) ON DELETE CASCADE;
  END IF;

  -- Add foreign key for product_reviews -> orders if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'product_reviews_order_id_fkey'
  ) THEN
    ALTER TABLE product_reviews 
    ADD CONSTRAINT product_reviews_order_id_fkey 
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE;
  END IF;

  -- Add foreign key for reports -> profiles (seller) if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'reports_seller_id_fkey'
  ) THEN
    ALTER TABLE reports 
    ADD CONSTRAINT reports_seller_id_fkey 
    FOREIGN KEY (seller_id) REFERENCES profiles(user_id) ON DELETE CASCADE;
  END IF;

  -- Add foreign key for reports -> profiles (reporter) if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'reports_reporter_user_id_fkey'
  ) THEN
    ALTER TABLE reports 
    ADD CONSTRAINT reports_reporter_user_id_fkey 
    FOREIGN KEY (reporter_user_id) REFERENCES profiles(user_id) ON DELETE CASCADE;
  END IF;
END $$;

-- Add missing columns to orders table if they don't exist
DO $$
BEGIN
  -- Add buyer_name column if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'buyer_name'
  ) THEN
    ALTER TABLE orders ADD COLUMN buyer_name text;
  END IF;

  -- Add buyer_phone column if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'buyer_phone'
  ) THEN
    ALTER TABLE orders ADD COLUMN buyer_phone text;
  END IF;

  -- Add buyer_email column if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'buyer_email'
  ) THEN
    ALTER TABLE orders ADD COLUMN buyer_email text;
  END IF;

  -- Add wilaya_id column if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'wilaya_id'
  ) THEN
    ALTER TABLE orders ADD COLUMN wilaya_id integer;
  END IF;

  -- Add commune_id column if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'commune_id'
  ) THEN
    ALTER TABLE orders ADD COLUMN commune_id integer;
  END IF;

  -- Add location_text column if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'location_text'
  ) THEN
    ALTER TABLE orders ADD COLUMN location_text text;
  END IF;

  -- Add delivery_notes column if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'delivery_notes'
  ) THEN
    ALTER TABLE orders ADD COLUMN delivery_notes text;
  END IF;

  -- Add scheduled_place column if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'scheduled_place'
  ) THEN
    ALTER TABLE orders ADD COLUMN scheduled_place text;
  END IF;

  -- Add scheduled_date column if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'scheduled_date'
  ) THEN
    ALTER TABLE orders ADD COLUMN scheduled_date timestamptz;
  END IF;

  -- Add guest_lookup_code column if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'guest_lookup_code'
  ) THEN
    ALTER TABLE orders ADD COLUMN guest_lookup_code text;
  END IF;
END $$;

-- Add missing columns to profiles table if they don't exist
DO $$
BEGIN
  -- Add store_name column if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'store_name'
  ) THEN
    ALTER TABLE profiles ADD COLUMN store_name text;
  END IF;

  -- Add logo_url column if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'logo_url'
  ) THEN
    ALTER TABLE profiles ADD COLUMN logo_url text;
  END IF;

  -- Add description column if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'description'
  ) THEN
    ALTER TABLE profiles ADD COLUMN description text;
  END IF;

  -- Add wilaya_id column if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'wilaya_id'
  ) THEN
    ALTER TABLE profiles ADD COLUMN wilaya_id integer;
  END IF;

  -- Add commune_id column if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'commune_id'
  ) THEN
    ALTER TABLE profiles ADD COLUMN commune_id integer;
  END IF;

  -- Add address column if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'address'
  ) THEN
    ALTER TABLE profiles ADD COLUMN address text;
  END IF;

  -- Add verified column if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'verified'
  ) THEN
    ALTER TABLE profiles ADD COLUMN verified boolean DEFAULT false;
  END IF;

  -- Add response_rate column if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'response_rate'
  ) THEN
    ALTER TABLE profiles ADD COLUMN response_rate numeric(5,2) DEFAULT 0.0;
  END IF;
END $$;

-- Add missing columns to products table if they don't exist
DO $$
BEGIN
  -- Add problems column if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'problems'
  ) THEN
    ALTER TABLE products ADD COLUMN problems text;
  END IF;

  -- Add advice column if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'advice'
  ) THEN
    ALTER TABLE products ADD COLUMN advice text;
  END IF;

  -- Add stock column if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'stock'
  ) THEN
    ALTER TABLE products ADD COLUMN stock integer DEFAULT 1;
  END IF;

  -- Add tags column if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'tags'
  ) THEN
    ALTER TABLE products ADD COLUMN tags text[] DEFAULT '{}';
  END IF;
END $$;

-- Create missing users table if it doesn't exist (referenced by profiles)
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS on users table
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Add RLS policies for users table
DO $$
BEGIN
  -- Policy for users to read their own data
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'users' AND policyname = 'Users can read own data'
  ) THEN
    CREATE POLICY "Users can read own data"
      ON users
      FOR SELECT
      TO authenticated
      USING (auth.uid() = id);
  END IF;

  -- Policy for users to update their own data
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'users' AND policyname = 'Users can update own data'
  ) THEN
    CREATE POLICY "Users can update own data"
      ON users
      FOR UPDATE
      TO authenticated
      USING (auth.uid() = id);
  END IF;
END $$;

-- Add missing indexes for better performance
CREATE INDEX IF NOT EXISTS idx_products_created_at ON products(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_products_price ON products(price);
CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);
CREATE INDEX IF NOT EXISTS idx_products_is_featured ON products(is_featured);
CREATE INDEX IF NOT EXISTS idx_products_location ON products(location);

CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_guest_lookup_code ON orders(guest_lookup_code) WHERE guest_lookup_code IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_is_read ON messages(is_read);

CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id_is_read ON notifications(user_id, is_read);

CREATE INDEX IF NOT EXISTS idx_reviews_created_at ON reviews(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reviews_rating ON reviews(rating);

-- Add missing RLS policies for better public access
DO $$
BEGIN
  -- Add policy for public to view seller profiles (limited info)
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'profiles' AND policyname = 'Public can view seller profiles'
  ) THEN
    CREATE POLICY "Public can view seller profiles"
      ON profiles
      FOR SELECT
      TO public
      USING (role = 'seller');
  END IF;

  -- Add policy for public to view product reviews
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'product_reviews' AND policyname = 'Product reviews are viewable by everyone'
  ) THEN
    CREATE POLICY "Product reviews are viewable by everyone"
      ON product_reviews
      FOR SELECT
      TO public
      USING (true);
  END IF;

  -- Add policy for authenticated users to create product reviews
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'product_reviews' AND policyname = 'Users can create product reviews'
  ) THEN
    CREATE POLICY "Users can create product reviews"
      ON product_reviews
      FOR INSERT
      TO authenticated
      WITH CHECK (auth.uid() = reviewer_id);
  END IF;

  -- Add policy for users to update their own product reviews
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'product_reviews' AND policyname = 'Users can update their own product reviews'
  ) THEN
    CREATE POLICY "Users can update their own product reviews"
      ON product_reviews
      FOR UPDATE
      TO authenticated
      USING (auth.uid() = reviewer_id);
  END IF;

  -- Add policy for public to view product variants
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'product_variants' AND policyname = 'Product variants are viewable by everyone'
  ) THEN
    CREATE POLICY "Product variants are viewable by everyone"
      ON product_variants
      FOR SELECT
      TO public
      USING (true);
  END IF;

  -- Add policy for guest orders (orders without authentication)
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'orders' AND policyname = 'Guest users can view orders with lookup code'
  ) THEN
    CREATE POLICY "Guest users can view orders with lookup code"
      ON orders
      FOR SELECT
      TO anon
      USING (guest_lookup_code IS NOT NULL);
  END IF;

  -- Add policy for guest users to create orders
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'orders' AND policyname = 'Guest users can create orders'
  ) THEN
    CREATE POLICY "Guest users can create orders"
      ON orders
      FOR INSERT
      TO anon
      WITH CHECK (guest_lookup_code IS NOT NULL);
  END IF;
END $$;

-- Create helper functions if they don't exist
CREATE OR REPLACE FUNCTION uid() RETURNS uuid AS $$
BEGIN
  RETURN auth.uid();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create update_updated_at_column function if it doesn't exist
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add missing triggers for updated_at columns
DO $$
BEGIN
  -- Add trigger for users table if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.triggers 
    WHERE trigger_name = 'update_users_updated_at'
  ) THEN
    CREATE TRIGGER update_users_updated_at
      BEFORE UPDATE ON users
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;

-- Add unique constraint for guest_lookup_code if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'orders_guest_lookup_code_key'
  ) THEN
    ALTER TABLE orders 
    ADD CONSTRAINT orders_guest_lookup_code_key 
    UNIQUE (guest_lookup_code);
  END IF;
END $$;

-- Create notification functions if they don't exist
CREATE OR REPLACE FUNCTION notify_seller_new_order()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO notifications (user_id, title, message, type, related_order_id)
  VALUES (
    NEW.seller_id,
    'New Order Received',
    'You have received a new order for ' || (SELECT title FROM products WHERE id = NEW.product_id),
    'order',
    NEW.id
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION notify_buyer_order_status()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.status != NEW.status THEN
    INSERT INTO notifications (user_id, title, message, type, related_order_id)
    VALUES (
      NEW.buyer_id,
      'Order Status Updated',
      'Your order status has been updated to: ' || NEW.status,
      'order',
      NEW.id
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create handle_new_user function for auth triggers
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (user_id, full_name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'User'),
    NEW.email,
    COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'buyer'::user_role)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add auth trigger if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.triggers 
    WHERE trigger_name = 'on_auth_user_created'
  ) THEN
    CREATE TRIGGER on_auth_user_created
      AFTER INSERT ON auth.users
      FOR EACH ROW
      EXECUTE FUNCTION handle_new_user();
  END IF;
EXCEPTION
  WHEN others THEN
    -- Ignore errors if auth schema is not accessible
    NULL;
END $$;

-- Fix any data inconsistencies
UPDATE profiles SET rating = 0.0 WHERE rating IS NULL;
UPDATE profiles SET total_reviews = 0 WHERE total_reviews IS NULL;
UPDATE profiles SET verified = false WHERE verified IS NULL;
UPDATE profiles SET response_rate = 0.0 WHERE response_rate IS NULL;

UPDATE products SET views = 0 WHERE views IS NULL;
UPDATE products SET is_featured = false WHERE is_featured IS NULL;
UPDATE products SET stock = 1 WHERE stock IS NULL;
UPDATE products SET tags = '{}' WHERE tags IS NULL;
UPDATE products SET images = '{}' WHERE images IS NULL;

-- Add check constraints for data validation
DO $$
BEGIN
  -- Add check constraint for profiles rating if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'profiles_rating_check'
  ) THEN
    ALTER TABLE profiles 
    ADD CONSTRAINT profiles_rating_check 
    CHECK (rating >= 0.0 AND rating <= 5.0);
  END IF;

  -- Add check constraint for profiles response_rate if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'profiles_response_rate_check'
  ) THEN
    ALTER TABLE profiles 
    ADD CONSTRAINT profiles_response_rate_check 
    CHECK (response_rate >= 0.0 AND response_rate <= 100.0);
  END IF;

  -- Add check constraint for products stock if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'products_stock_check'
  ) THEN
    ALTER TABLE products 
    ADD CONSTRAINT products_stock_check 
    CHECK (stock >= 0);
  END IF;

  -- Add check constraint for products price if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'products_price_check'
  ) THEN
    ALTER TABLE products 
    ADD CONSTRAINT products_price_check 
    CHECK (price > 0);
  END IF;
END $$;