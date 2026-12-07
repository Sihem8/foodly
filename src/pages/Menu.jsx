import { useEffect, useMemo, useState } from "react";
import { Search, Star } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { useCart } from "../context/CartContext";
import { supabase } from "../lib/supabase";
import { products as fallbackProducts } from "../data/products";
import ProductDetails from "../components/ProductDetails";

function formatProduct(product, language) {
  return {
    id: product.id,
    name:
      language === "fr"
        ? product.name_fr || product.name
        : language === "ar"
        ? product.name_ar || product.name
        : product.name,
    description:
      language === "fr"
        ? product.description_fr || product.description || ""
        : language === "ar"
        ? product.description_ar || product.description || ""
        : product.description || "",
    price: Number(product.price),
    image: product.image_url || product.image || "/food-placeholder.svg",
    rating: Number(product.rating) || null,
    categoryId: product.category_id || product.category?.id || product.category,
    category: product.category?.name || product.category || "Other",
  };
}

function Menu() {
  const { language, t } = useLanguage();
  const { addToCart, cartCount } = useCart();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadMenu() {
      setLoading(true);
      setError("");
      try {
        if (!supabase) throw new Error("Supabase is not configured.");

        const { data: restaurant, error: restaurantError } = await supabase
          .from("restaurants")
          .select("id")
          .eq("slug", "foodly")
          .single();
        if (restaurantError) throw restaurantError;

        const [{ data: categoryRows, error: categoryError }, { data: productRows, error: productError }] = await Promise.all([
          supabase
            .from("categories")
            .select("id, name, name_fr, name_ar, sort_order")
            .eq("restaurant_id", restaurant.id)
            .eq("is_active", true)
            .order("sort_order", { ascending: true }),
          supabase
            .from("products")
            .select(`id, category_id, name, name_fr, name_ar, description, description_fr, description_ar, price, image_url, is_available, category:categories (id, name)`)
            .eq("restaurant_id", restaurant.id)
            .eq("is_available", true)
            .order("created_at", { ascending: false }),
        ]);

        if (categoryError) throw categoryError;
        if (productError) throw productError;
        if (!active) return;

        setCategories((categoryRows || []).map((category) => ({
          id: category.id,
          name: language === "fr"
            ? category.name_fr || category.name
            : language === "ar"
            ? category.name_ar || category.name
            : category.name,
        })));
        setProducts((productRows || []).map((product) => formatProduct(product, language)));
      } catch (loadError) {
        console.error("FOODLY full menu error:", loadError);
        if (!active) return;
        const sampleProducts = fallbackProducts.map((product) => ({
          ...product,
          categoryId: product.category,
        }));
        setProducts(sampleProducts);
        setCategories([...new Set(sampleProducts.map((product) => product.category))]
          .map((name) => ({ id: name, name })));
        setError(language === "fr"
          ? "Menu en direct indisponible : affichage des plats de démonstration."
          : language === "ar"
          ? "القائمة المباشرة غير متاحة؛ نعرض أطباقاً تجريبية."
          : "The live menu is unavailable. Showing demo dishes.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadMenu();
    return () => { active = false; };
  }, [language]);

  const allLabel = language === "fr" ? "Tout" : language === "ar" ? "الكل" : "All dishes";
  const searchPlaceholder = language === "fr"
    ? "Rechercher un plat..."
    : language === "ar"
    ? "ابحث عن طبق..."
    : "Search dishes...";
  const filteredProducts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return products.filter((product) =>
      (activeCategory === "All" || product.categoryId === activeCategory) &&
      (!query || `${product.name} ${product.description} ${product.category}`.toLocaleLowerCase().includes(query))
    );
  }, [products, activeCategory, search]);

  return (
    <main className="menu-page section" id="menu">
      <div className="section-heading menu-page-heading">
        <div>
          <span className="eyebrow">FOODLY</span>
          <h1>{language === "fr" ? "Tout le menu" : language === "ar" ? "كل القائمة" : "Our Full Menu"}</h1>
          <p>{language === "fr" ? "Choisissez parmi tous nos plats fraîchement préparés." : language === "ar" ? "اختر من جميع أطباقنا الطازجة." : "Browse every freshly prepared dish on the menu."}</p>
        </div>
        <span className="cart-count">{cartCount} {language === "fr" ? "articles dans le panier" : language === "ar" ? "عنصر في السلة" : "items in your cart"}</span>
      </div>

      <div className="menu-toolbar menu-page-toolbar">
        <div className="search-box">
          <Search size={18} aria-hidden="true" />
          <input type="search" placeholder={searchPlaceholder} value={search} onChange={(event) => setSearch(event.target.value)} />
        </div>
      </div>

      <div className="menu-category-filters" aria-label={language === "fr" ? "Filtrer par catégorie" : language === "ar" ? "تصفية حسب الفئة" : "Filter by category"}>
        <button className={activeCategory === "All" ? "active" : ""} onClick={() => setActiveCategory("All")}>{allLabel}</button>
        {categories.map((category) => (
          <button key={category.id} className={activeCategory === category.id ? "active" : ""} onClick={() => setActiveCategory(category.id)}>{category.name}</button>
        ))}
      </div>

      {error && <p className="menu-fallback-notice" role="status">{error}</p>}
      {loading ? (
        <p className="empty-results">{language === "fr" ? "Chargement du menu..." : language === "ar" ? "جارٍ تحميل القائمة..." : "Loading the menu..."}</p>
      ) : filteredProducts.length ? (
        <div className="dish-grid menu-page-grid">
          {filteredProducts.map((dish) => (
            <article className="dish-card" key={dish.id} onClick={() => setSelectedProduct(dish)}>
              <img src={dish.image} alt={dish.name} loading="lazy" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = "/food-placeholder.svg"; }} />
              <div className="dish-info">
                <span className="dish-category">{dish.category}</span>
                {dish.rating && <div className="dish-rating"><Star size={15} fill="currentColor" /><strong>{dish.rating.toFixed(1)}</strong></div>}
                <div className="dish-title-row"><h3>{dish.name}</h3></div>
                <p className="dish-description">{dish.description}</p>
                <div className="dish-bottom">
                  <strong>{dish.price.toFixed(3)} DT</strong>
                  <button onClick={(event) => { event.stopPropagation(); addToCart(dish); }} aria-label={`${t("addToCart")}: ${dish.name}`}>+</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="empty-results">{language === "fr" ? "Aucun plat trouvé. Essayez une autre recherche." : language === "ar" ? "لم يتم العثور على أطباق." : "No dishes found. Try another search."}</p>
      )}

      {selectedProduct && <ProductDetails product={selectedProduct} onClose={() => setSelectedProduct(null)} />}
    </main>
  );
}

export default Menu;
