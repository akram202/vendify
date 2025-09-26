-- Add notification system table
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info', -- 'info', 'success', 'warning', 'error', 'order'
  is_read BOOLEAN DEFAULT false,
  related_order_id UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS for notifications
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Policies for notifications
CREATE POLICY "Users can view their own notifications" 
ON public.notifications 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own notifications" 
ON public.notifications 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Add product variants table
CREATE TABLE public.product_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL,
  variant_type TEXT NOT NULL, -- 'size', 'color', 'material', etc.
  variant_value TEXT NOT NULL,
  price_modifier NUMERIC DEFAULT 0, -- price difference from base price
  stock_quantity INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS for product variants
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;

-- Policies for product variants
CREATE POLICY "Product variants are viewable by everyone" 
ON public.product_variants 
FOR SELECT 
USING (true);

CREATE POLICY "Sellers can manage their product variants" 
ON public.product_variants 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.products 
    WHERE products.id = product_variants.product_id 
    AND products.seller_id = auth.uid()
  )
);

-- Add product reviews table
CREATE TABLE public.product_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL,
  reviewer_id UUID NOT NULL,
  order_id UUID,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS for product reviews
ALTER TABLE public.product_reviews ENABLE ROW LEVEL SECURITY;

-- Policies for product reviews
CREATE POLICY "Product reviews are viewable by everyone" 
ON public.product_reviews 
FOR SELECT 
USING (true);

CREATE POLICY "Users can create reviews for their purchases" 
ON public.product_reviews 
FOR INSERT 
WITH CHECK (auth.uid() = reviewer_id);

-- Add delivery_time field to products
ALTER TABLE public.products ADD COLUMN delivery_time TEXT DEFAULT '2-3 days';

-- Add more detailed order information
ALTER TABLE public.orders 
ADD COLUMN full_name TEXT,
ADD COLUMN phone TEXT,
ADD COLUMN email TEXT,
ADD COLUMN selected_variant_id UUID;

-- Create function to send notifications
CREATE OR REPLACE FUNCTION public.create_notification(
  p_user_id UUID,
  p_title TEXT,
  p_message TEXT,
  p_type TEXT DEFAULT 'info',
  p_related_order_id UUID DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  notification_id UUID;
BEGIN
  INSERT INTO public.notifications (user_id, title, message, type, related_order_id)
  VALUES (p_user_id, p_title, p_message, p_type, p_related_order_id)
  RETURNING id INTO notification_id;
  
  RETURN notification_id;
END;
$$;

-- Create trigger to notify seller when new order is created
CREATE OR REPLACE FUNCTION public.notify_seller_new_order()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Notify seller about new order
  PERFORM public.create_notification(
    NEW.seller_id,
    'New Order Received',
    'You have received a new order for your product. Please review and respond.',
    'order',
    NEW.id
  );
  
  RETURN NEW;
END;
$$;

-- Create trigger for new orders
CREATE TRIGGER notify_seller_on_new_order
  AFTER INSERT ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_seller_new_order();

-- Create trigger to notify buyer when order status changes
CREATE OR REPLACE FUNCTION public.notify_buyer_order_status()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Only notify if status actually changed and it's not the initial creation
  IF OLD.status IS DISTINCT FROM NEW.status AND OLD.status IS NOT NULL THEN
    PERFORM public.create_notification(
      NEW.buyer_id,
      'Order Status Updated',
      CASE NEW.status
        WHEN 'accepted' THEN 'Your order has been accepted by the seller!'
        WHEN 'rejected' THEN 'Your order has been rejected by the seller.'
        WHEN 'shipped' THEN 'Your order has been shipped!'
        WHEN 'delivered' THEN 'Your order has been delivered!'
        ELSE 'Your order status has been updated to ' || NEW.status
      END,
      'order',
      NEW.id
    );
  END IF;
  
  RETURN NEW;
END;
$$;