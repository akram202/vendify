-- Fix security warnings by updating function search paths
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
SET search_path = ''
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

CREATE OR REPLACE FUNCTION public.notify_seller_new_order()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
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

CREATE OR REPLACE FUNCTION public.notify_buyer_order_status()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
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

-- Create trigger for order status updates  
DROP TRIGGER IF EXISTS notify_buyer_on_order_status_change ON public.orders;
CREATE TRIGGER notify_buyer_on_order_status_change
  AFTER UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_buyer_order_status();