-- Keep the public menu read-only while allowing signed-in FOODLY admins to edit it.
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON TABLE public.products, public.categories TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.products, public.categories TO authenticated;

DROP POLICY IF EXISTS foodly_public_read_products ON public.products;
CREATE POLICY foodly_public_read_products
ON public.products
FOR SELECT
TO anon, authenticated
USING (
  is_available = true
  AND EXISTS (
    SELECT 1
    FROM public.restaurants AS restaurant
    WHERE restaurant.id = products.restaurant_id
      AND restaurant.slug = 'foodly'
  )
);

DROP POLICY IF EXISTS foodly_public_read_categories ON public.categories;
CREATE POLICY foodly_public_read_categories
ON public.categories
FOR SELECT
TO anon, authenticated
USING (
  is_active = true
  AND EXISTS (
    SELECT 1
    FROM public.restaurants AS restaurant
    WHERE restaurant.id = categories.restaurant_id
      AND restaurant.slug = 'foodly'
  )
);

DROP POLICY IF EXISTS foodly_admin_manage_products ON public.products;
CREATE POLICY foodly_admin_manage_products
ON public.products
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.profiles AS profile
    WHERE profile.id = auth.uid()
      AND profile.role IN ('owner', 'admin')
  )
  AND EXISTS (
    SELECT 1
    FROM public.restaurants AS restaurant
    WHERE restaurant.id = products.restaurant_id
      AND restaurant.slug = 'foodly'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.profiles AS profile
    WHERE profile.id = auth.uid()
      AND profile.role IN ('owner', 'admin')
  )
  AND EXISTS (
    SELECT 1
    FROM public.restaurants AS restaurant
    WHERE restaurant.id = products.restaurant_id
      AND restaurant.slug = 'foodly'
  )
);

DROP POLICY IF EXISTS foodly_admin_manage_categories ON public.categories;
CREATE POLICY foodly_admin_manage_categories
ON public.categories
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.profiles AS profile
    WHERE profile.id = auth.uid()
      AND profile.role IN ('owner', 'admin')
  )
  AND EXISTS (
    SELECT 1
    FROM public.restaurants AS restaurant
    WHERE restaurant.id = categories.restaurant_id
      AND restaurant.slug = 'foodly'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.profiles AS profile
    WHERE profile.id = auth.uid()
      AND profile.role IN ('owner', 'admin')
  )
  AND EXISTS (
    SELECT 1
    FROM public.restaurants AS restaurant
    WHERE restaurant.id = categories.restaurant_id
      AND restaurant.slug = 'foodly'
  )
);
