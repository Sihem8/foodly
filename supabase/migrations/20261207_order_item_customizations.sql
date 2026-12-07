-- Adds server-priced customizations and the FOODLY20 first-order offer.
-- Run this migration in Supabase before deploying the matching UI.
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS discount_amount numeric(10,3) NOT NULL DEFAULT 0;

CREATE OR REPLACE FUNCTION public.place_foodly_order(
  p_customer_name text,
  p_customer_phone text,
  p_governorate text,
  p_city text,
  p_address text,
  p_notes text,
  p_items jsonb,
  p_promo_code text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_restaurant_id uuid;
  v_delivery_fee numeric(10,3);
  v_order_id uuid;
  v_subtotal numeric(10,3) := 0;
  v_discount_amount numeric(10,3) := 0;
  v_product_id uuid;
  v_quantity integer;
  v_product_name text;
  v_price numeric(10,3);
  v_size text;
  v_size_label text;
  v_price_modifier numeric(10,3);
  v_addon_total numeric(10,3);
  v_addon_id text;
  v_addon_label text;
  v_addon_summary text;
  v_category_name text;
  v_addons jsonb;
  v_addon_item jsonb;
  v_instructions text;
  v_order_notes text := nullif(trim(coalesce(p_notes, '')), '');
  v_item jsonb;
BEGIN
  IF p_customer_name IS NULL OR trim(p_customer_name) = ''
     OR p_customer_phone IS NULL
     OR p_governorate IS NULL
     OR p_city IS NULL
     OR p_address IS NULL THEN
    RAISE EXCEPTION 'Please complete all required customer details.';
  END IF;

  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' THEN
    RAISE EXCEPTION 'Your order is empty.';
  END IF;

  IF jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Your order is empty.';
  END IF;

  SELECT id, delivery_fee
  INTO v_restaurant_id, v_delivery_fee
  FROM restaurants
  WHERE slug = 'foodly'
    AND is_active = true;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Restaurant is unavailable.';
  END IF;

  -- Validate every item and calculate prices on the server. Never trust a
  -- price modifier sent by the browser.
  FOR v_item IN SELECT value FROM jsonb_array_elements(p_items)
  LOOP
    v_product_id := (v_item->>'product_id')::uuid;
    v_quantity := (v_item->>'quantity')::integer;
    v_size := coalesce(nullif(v_item->>'size', ''), 'regular');
    v_instructions := left(trim(coalesce(v_item->>'instructions', '')), 160);
    v_addons := coalesce(v_item->'addons', '[]'::jsonb);
    v_addon_total := 0;
    v_addon_summary := '';

    IF jsonb_typeof(v_addons) <> 'array' THEN
      RAISE EXCEPTION 'Invalid product add-ons.';
    END IF;

    IF jsonb_array_length(v_addons) > 3 THEN
      RAISE EXCEPTION 'Invalid product add-ons.';
    END IF;

    IF v_quantity IS NULL OR v_quantity < 1 OR v_quantity > 50 THEN
      RAISE EXCEPTION 'Invalid product quantity.';
    END IF;

    CASE v_size
      WHEN 'regular' THEN
        v_size_label := 'Regular';
        v_price_modifier := 0;
      WHEN 'large' THEN
        v_size_label := 'Large';
        v_price_modifier := 3.000;
      WHEN 'extra_large' THEN
        v_size_label := 'Extra large';
        v_price_modifier := 5.000;
      ELSE
        RAISE EXCEPTION 'Invalid serving size.';
    END CASE;

    SELECT p.name, p.price, coalesce(c.name, '')
    INTO v_product_name, v_price, v_category_name
    FROM products AS p
    LEFT JOIN categories AS c ON c.id = p.category_id
    WHERE p.id = v_product_id
      AND p.restaurant_id = v_restaurant_id
      AND p.is_available = true;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'A product is unavailable.';
    END IF;

    FOR v_addon_item IN SELECT value FROM jsonb_array_elements(v_addons)
    LOOP
      v_addon_id := v_addon_item #>> '{}';
      CASE v_addon_id
        WHEN 'extra_cheese' THEN
          v_addon_label := 'Extra cheese';
          v_addon_total := v_addon_total + 1.500;
        WHEN 'extra_sauce' THEN
          v_addon_label := 'Extra sauce';
          v_addon_total := v_addon_total + 0.800;
        WHEN 'jalapenos' THEN
          v_addon_label := 'Jalapenos';
          v_addon_total := v_addon_total + 0.700;
        ELSE
          RAISE EXCEPTION 'Invalid product add-on.';
      END CASE;

      IF NOT (v_category_name ILIKE ANY (
        ARRAY['%burger%', '%pizza%', '%pasta%', '%sandwich%', '%pates%', '%p%te%']
      )) THEN
        RAISE EXCEPTION 'Add-ons are not available for this product.';
      END IF;

      v_addon_summary := concat_ws(', ', nullif(v_addon_summary, ''), v_addon_label);
    END LOOP;

    v_subtotal := v_subtotal + ((v_price + v_price_modifier + v_addon_total) * v_quantity);

    IF v_size <> 'regular' OR v_instructions <> '' OR v_addon_summary <> '' THEN
      v_order_notes := concat_ws(
        E'\n',
        v_order_notes,
        concat(
          v_product_name,
          ': ',
          v_size_label,
          CASE WHEN v_addon_summary <> '' THEN concat(' | Add-ons: ', v_addon_summary) ELSE '' END,
          CASE WHEN v_instructions <> '' THEN concat(' | Note: ', v_instructions) ELSE '' END
        )
      );
    END IF;
  END LOOP;

  IF upper(trim(coalesce(p_promo_code, ''))) = 'FOODLY20' THEN
    IF EXISTS (
      SELECT 1
      FROM orders
      WHERE customer_phone = p_customer_phone
        AND restaurant_id = v_restaurant_id
    ) THEN
      RAISE EXCEPTION 'The FOODLY20 offer is for first orders only.';
    END IF;

    v_discount_amount := round(v_subtotal * 0.20, 3);
  ELSIF nullif(trim(coalesce(p_promo_code, '')), '') IS NOT NULL THEN
    RAISE EXCEPTION 'This promo code is not valid.';
  END IF;

  INSERT INTO orders (
    restaurant_id,
    customer_name,
    customer_phone,
    governorate,
    city,
    address,
    notes,
    payment_method,
    status,
    subtotal,
    discount_amount,
    delivery_fee,
    total
  )
  VALUES (
    v_restaurant_id,
    trim(p_customer_name),
    p_customer_phone,
    p_governorate,
    p_city,
    p_address,
    v_order_notes,
    'Cash on Delivery',
    'pending',
    v_subtotal,
    v_discount_amount,
    v_delivery_fee,
    v_subtotal - v_discount_amount + v_delivery_fee
  )
  RETURNING id INTO v_order_id;

  FOR v_item IN SELECT value FROM jsonb_array_elements(p_items)
  LOOP
    v_product_id := (v_item->>'product_id')::uuid;
    v_quantity := (v_item->>'quantity')::integer;
    v_size := coalesce(nullif(v_item->>'size', ''), 'regular');
    v_addons := coalesce(v_item->'addons', '[]'::jsonb);
    v_addon_total := 0;

    CASE v_size
      WHEN 'regular' THEN v_price_modifier := 0;
      WHEN 'large' THEN v_price_modifier := 3.000;
      WHEN 'extra_large' THEN v_price_modifier := 5.000;
    END CASE;

    FOR v_addon_item IN SELECT value FROM jsonb_array_elements(v_addons)
    LOOP
      v_addon_id := v_addon_item #>> '{}';
      CASE v_addon_id
        WHEN 'extra_cheese' THEN v_addon_total := v_addon_total + 1.500;
        WHEN 'extra_sauce' THEN v_addon_total := v_addon_total + 0.800;
        WHEN 'jalapenos' THEN v_addon_total := v_addon_total + 0.700;
      END CASE;
    END LOOP;

    SELECT name, price
    INTO v_product_name, v_price
    FROM products
    WHERE id = v_product_id
      AND restaurant_id = v_restaurant_id
      AND is_available = true;

    INSERT INTO order_items (
      order_id,
      product_id,
      product_name,
      quantity,
      unit_price,
      line_total
    )
    VALUES (
      v_order_id,
      v_product_id,
      v_product_name,
      v_quantity,
      v_price + v_price_modifier + v_addon_total,
      (v_price + v_price_modifier + v_addon_total) * v_quantity
    );
  END LOOP;

  RETURN v_order_id;
END;
$function$;

GRANT EXECUTE ON FUNCTION public.place_foodly_order(
  text, text, text, text, text, text, jsonb, text
) TO anon, authenticated;
