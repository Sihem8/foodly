-- Add the expanded FOODLY menu. Safe to run again: matching products are updated.
-- Run this in Supabase Dashboard > SQL Editor after confirming your restaurant slug is "foodly".

DO $foodly_menu$
DECLARE
  v_restaurant_id uuid;
  v_category_id uuid;
  v_product_id uuid;
  v_sort_order integer;
  v_row record;
BEGIN
  SELECT id
  INTO v_restaurant_id
  FROM public.restaurants
  WHERE slug = 'foodly'
  LIMIT 1;

  IF v_restaurant_id IS NULL THEN
    RAISE EXCEPTION 'No restaurant with slug foodly was found.';
  END IF;

  -- Ensure every category used below exists for this restaurant.
  FOR v_row IN
    SELECT * FROM (VALUES
      ('Burgers', 'Burgers', 'برغر'),
      ('Pizza', 'Pizzas', 'بيتزا'),
      ('Pasta', 'Pâtes', 'معكرونة'),
      ('Healthy', 'Salades', 'سلطات'),
      ('Sides', 'Accompagnements', 'أطباق جانبية'),
      ('Desserts', 'Desserts', 'حلويات'),
      ('Drinks', 'Boissons', 'مشروبات')
    ) AS category_data(name, name_fr, name_ar)
  LOOP
    SELECT id INTO v_category_id
    FROM public.categories
    WHERE restaurant_id = v_restaurant_id
      AND lower(name) = lower(v_row.name)
    LIMIT 1;

    IF v_category_id IS NULL THEN
      SELECT coalesce(max(sort_order), 0) + 1
      INTO v_sort_order
      FROM public.categories
      WHERE restaurant_id = v_restaurant_id;

      INSERT INTO public.categories (
        restaurant_id, name, name_fr, name_ar, sort_order, is_active
      ) VALUES (
        v_restaurant_id, v_row.name, v_row.name_fr, v_row.name_ar,
        v_sort_order, true
      );
    ELSE
      UPDATE public.categories
      SET name_fr = v_row.name_fr,
          name_ar = v_row.name_ar,
          is_active = true
      WHERE id = v_category_id;
    END IF;
  END LOOP;

  -- Insert new products or refresh them by restaurant + product name.
  FOR v_row IN
    SELECT * FROM (VALUES
      ('Burgers', 'Double Smash Burger', 'Double Smash Burger', 'برغر سماش مزدوج', 'Two seared beef patties, melted cheddar, pickles and house sauce.', 'Deux steaks de bœuf saisis, cheddar fondu, cornichons et sauce maison.', 'قطعتا لحم بقري مشويتان مع جبن شيدر ومخلل وصلصة خاصة.', 24.000::numeric, 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=85'),
      ('Burgers', 'Crispy Chicken Burger', 'Burger au poulet croustillant', 'برغر دجاج مقرمش', 'Crispy chicken, lettuce, tomato and creamy garlic mayo.', 'Poulet croustillant, salade, tomate et mayonnaise à l’ail.', 'دجاج مقرمش مع الخس والطماطم ومايونيز الثوم.', 20.000::numeric, 'https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=900&q=85'),
      ('Pizza', 'Pepperoni Pizza', 'Pizza pepperoni', 'بيتزا بيبروني', 'Stone-baked pizza with mozzarella, tomato and spicy pepperoni.', 'Pizza cuite au four avec mozzarella, tomate et pepperoni épicé.', 'بيتزا بالفرن مع الموزاريلا والطماطم والبيبروني الحار.', 26.000::numeric, 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=900&q=85'),
      ('Pizza', 'BBQ Chicken Pizza', 'Pizza au poulet barbecue', 'بيتزا دجاج باربكيو', 'Smoky barbecue chicken, red onion and melted mozzarella.', 'Poulet barbecue fumé, oignon rouge et mozzarella fondue.', 'دجاج باربكيو مدخن مع البصل الأحمر والموزاريلا.', 28.000::numeric, 'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=900&q=85'),
      ('Pasta', 'Chicken Alfredo', 'Poulet Alfredo', 'باستا ألفريدو بالدجاج', 'Tender chicken and pasta tossed in a creamy Parmesan sauce.', 'Poulet tendre et pâtes dans une sauce crémeuse au parmesan.', 'دجاج طري ومعكرونة بصلصة كريمية وجبن بارميزان.', 23.000::numeric, 'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=900&q=85'),
      ('Healthy', 'Classic Caesar Salad', 'Salade César classique', 'سلطة سيزر كلاسيكية', 'Crisp greens, Parmesan, crunchy croutons and Caesar dressing.', 'Salade croquante, parmesan, croûtons et sauce César.', 'خضار طازجة مع البارميزان والخبز المحمص وصلصة سيزر.', 16.000::numeric, 'https://images.unsplash.com/photo-1546793665-c74683f339c1?auto=format&fit=crop&w=900&q=85'),
      ('Sides', 'Golden French Fries', 'Frites dorées', 'بطاطا مقلية ذهبية', 'Hot, crispy fries with a pinch of sea salt.', 'Frites chaudes et croustillantes avec une pincée de sel.', 'بطاطا ساخنة ومقرمشة مع رشة ملح.', 7.000::numeric, 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=900&q=85'),
      ('Desserts', 'Chocolate Brownie', 'Brownie au chocolat', 'براوني بالشوكولاتة', 'A fudgy chocolate brownie with a soft center.', 'Brownie au chocolat fondant et cœur moelleux.', 'براوني شوكولاتة غنية بقلب طري.', 8.000::numeric, 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=85'),
      ('Desserts', 'Tiramisu Cup', 'Tiramisu en verrine', 'تيراميسو بالكوب', 'Coffee-soaked sponge layered with mascarpone cream and cocoa.', 'Biscuit au café, crème mascarpone et cacao.', 'طبقات من البسكويت بالقهوة وكريمة الماسكاربوني والكاكاو.', 11.000::numeric, 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=900&q=85'),
      ('Drinks', 'Iced Coffee', 'Café glacé', 'قهوة مثلجة', 'Chilled espresso with milk and plenty of ice.', 'Espresso froid avec du lait et beaucoup de glaçons.', 'إسبريسو بارد مع الحليب والكثير من الثلج.', 8.000::numeric, 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=85'),
      ('Drinks', 'Strawberry Milkshake', 'Milk-shake à la fraise', 'ميلك شيك بالفراولة', 'A cold, creamy strawberry shake blended to order.', 'Milk-shake froid et crémeux à la fraise, préparé à la commande.', 'ميلك شيك فراولة بارد وكريمي يُحضّر عند الطلب.', 10.000::numeric, 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=900&q=85')
    ) AS product_data(category_name, name, name_fr, name_ar, description, description_fr, description_ar, price, image_url)
  LOOP
    SELECT id INTO v_category_id
    FROM public.categories
    WHERE restaurant_id = v_restaurant_id
      AND lower(name) = lower(v_row.category_name)
    LIMIT 1;

    SELECT id INTO v_product_id
    FROM public.products
    WHERE restaurant_id = v_restaurant_id
      AND lower(name) = lower(v_row.name)
    LIMIT 1;

    IF v_product_id IS NULL THEN
      INSERT INTO public.products (
        restaurant_id, category_id, name, name_fr, name_ar,
        description, description_fr, description_ar,
        price, image_url, is_available
      ) VALUES (
        v_restaurant_id, v_category_id, v_row.name, v_row.name_fr, v_row.name_ar,
        v_row.description, v_row.description_fr, v_row.description_ar,
        v_row.price, v_row.image_url, true
      );
    ELSE
      UPDATE public.products
      SET category_id = v_category_id,
          name_fr = v_row.name_fr,
          name_ar = v_row.name_ar,
          description = v_row.description,
          description_fr = v_row.description_fr,
          description_ar = v_row.description_ar,
          price = v_row.price,
          image_url = v_row.image_url,
          is_available = true
      WHERE id = v_product_id;
    END IF;
  END LOOP;
END;
$foodly_menu$;

-- Refresh PostgREST's schema cache so the updated menu is available immediately.
NOTIFY pgrst, 'reload schema';
