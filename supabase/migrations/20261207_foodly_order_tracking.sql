-- Lets a customer check an order using its unguessable UUID.
-- Only the order status and placed time are exposed; customer details are not.
CREATE OR REPLACE FUNCTION public.get_foodly_order_tracking(p_order_id uuid)
RETURNS TABLE (order_status text, placed_at timestamptz)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $function$
  SELECT o.status::text, o.created_at
  FROM public.orders AS o
  JOIN public.restaurants AS r ON r.id = o.restaurant_id
  WHERE o.id = p_order_id
    AND r.slug = 'foodly'
  LIMIT 1;
$function$;

REVOKE ALL ON FUNCTION public.get_foodly_order_tracking(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_foodly_order_tracking(uuid) TO anon, authenticated;

NOTIFY pgrst, 'reload schema';
