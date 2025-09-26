-- Update notification trigger to use correct status values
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
        WHEN 'confirmed' THEN 'Your order has been confirmed by the seller!'
        WHEN 'cancelled' THEN 'Your order has been cancelled by the seller.'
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