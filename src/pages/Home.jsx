
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Clock,
  Truck,
  ShieldCheck,
  Search,
  Star,
  Percent,
  Smartphone,
  ArrowUpRight,
  Utensils,
  ShoppingBag,
  Plus,
} from "lucide-react";

import ProductDetails from "../components/ProductDetails";
import { Link, useLocation } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";
import { useCart } from "../context/CartContext";
import { supabase } from "../lib/supabase";
import { products as fallbackProducts } from "../data/products";

function getCategoryIcon(name = "") {
  const value = name.toLowerCase();

  if (/burger|برغر|برجر/.test(value)) return "🍔";
  if (/pizza|pizzas|بيتزا/.test(value)) return "🍕";
  if (/pasta|pâtes|معكرونة/.test(value)) return "🍝";
  if (/healthy|salad|santé|صحي|سلطة/.test(value)) return "🥗";
  if (/dessert|sweet|حلويات/.test(value)) return "🍰";
  if (/drink|boisson|مشروب/.test(value)) return "🥤";

  return "🍽️";
}

function translateCategory(category, language) {
  if (language === "fr") {
    return category.name_fr || category.name;
  }

  if (language === "ar") {
    return category.name_ar || category.name;
  }

  return category.name;
}

function translateProduct(product, language) {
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
    image: product.image_url || product.image,
    rating: Number(product.rating) || null,
    categoryId: product.category_id || product.category?.id || null,
    category: product.category?.name || product.category || "Other",
  };
}

function Home() {
  const { t, language } = useLanguage();
  const { addToCart, cartCount } = useCart();
  const location = useLocation();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const featuredDishes = products.slice(0, 3);
  const burgerPreview = products.find((product) =>
    /burger/i.test(`${product.category || ""} ${product.name || ""}`)
  ) || fallbackProducts[0];

  useEffect(() => {
    if (location.hash === "#about" || location.hash === "#faq") {
      const sectionId = location.hash.slice(1);
      requestAnimationFrame(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
      });
    }
  }, [location.hash]);

  // Fetch categories and products from Supabase
  useEffect(() => {
    let active = true;

    async function fetchMenu() {
      setLoading(true);
      setError("");

      try {
        if (!supabase) {
          throw new Error("Supabase is not configured.");
        }

        // Find FOODLY restaurant
        const { data: restaurant, error: restaurantError } =
          await supabase
            .from("restaurants")
            .select("id")
            .eq("slug", "foodly")
            .single();

        if (restaurantError) throw restaurantError;

        // Fetch active categories
        const { data: categoryData, error: categoryError } =
          await supabase
            .from("categories")
            .select("id, name, name_fr, name_ar, sort_order")
            .eq("restaurant_id", restaurant.id)
            .eq("is_active", true)
            .order("sort_order", { ascending: true });

        if (categoryError) throw categoryError;

        // Fetch available products
        const { data: productData, error: productsError } =
          await supabase
            .from("products")
            .select(`
              id,
              category_id,
              name,
              name_fr,
              name_ar,
              description,
              description_fr,
              description_ar,
              price,
              image_url,
              is_available,
              category:categories (
                id,
                name
              )
            `)
            .eq("restaurant_id", restaurant.id)
            .eq("is_available", true)
            .order("created_at", { ascending: false });

        if (productsError) throw productsError;

        if (!active) return;

        // Format categories
        const formattedCategories = (categoryData || []).map(
          (category) => ({
            id: category.id,
            name: translateCategory(category, language),
            originalName: category.name,
            icon: getCategoryIcon(
              `${category.name} ${category.name_fr || ""} ${category.name_ar || ""}`
            ),
          })
        );

        // Format products
        const formattedProducts = (productData || []).map(
          (product) => translateProduct(product, language)
        );

        setCategories(formattedCategories);
        setProducts(formattedProducts);
      } catch (err) {
        console.error("FOODLY menu error:", err);

        if (!active) return;

        setCategories([]);

        setProducts(
          fallbackProducts.map((product) => ({
            ...product,
            categoryId: product.categoryId || null,
          }))
        );

        setError(
          "We couldn't load the live menu. Showing demo products instead."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchMenu();

    return () => {
      active = false;
    };
  }, [language]);

  // Reset selected category if it no longer exists
  useEffect(() => {
    if (
      activeCategory !== "All" &&
      categories.length > 0 &&
      !categories.some((category) => category.id === activeCategory)
    ) {
      setActiveCategory("All");
    }
  }, [categories, activeCategory]);

  // Filter products by category and search
  const filteredProducts = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesCategory =
        activeCategory === "All" ||
        product.categoryId === activeCategory;

      const matchesSearch =
        !searchText ||
        product.name?.toLowerCase().includes(searchText) ||
        product.description?.toLowerCase().includes(searchText) ||
        product.category?.toLowerCase().includes(searchText);

      return matchesCategory && matchesSearch;
    });
  }, [products, activeCategory, search]);

  // Translated interface labels
  const allLabel =
    language === "fr"
      ? "Tout"
      : language === "ar"
      ? "الكل"
      : "All";

  const searchPlaceholder =
    language === "fr"
      ? "Rechercher un plat..."
      : language === "ar"
      ? "ابحث عن طبق..."
      : "Search delicious food...";

  const loadingLabel =
    language === "fr"
      ? "Chargement des plats..."
      : language === "ar"
      ? "جاري تحميل الأطباق..."
      : "Loading delicious food...";

  const emptyLabel =
    language === "fr"
      ? "Aucun plat trouvé. Essayez une autre recherche."
      : language === "ar"
      ? "لم يتم العثور على أطباق. جرب البحث مرة أخرى."
      : "No dishes found. Try another search.";

  const faqPreview = language === "fr"
    ? [
        ["Comment passer une commande ?", "Choisissez vos plats, ajoutez-les au panier et indiquez vos coordonnées à la caisse."],
        ["Quels sont les frais de livraison ?", "Les frais sont affichés dans le panier avant la validation."],
        ["Comment puis-je payer ?", "Le paiement se fait à la livraison, en espèces."],
      ]
    : language === "ar"
    ? [
        ["كيف أقدّم طلباً؟", "اختر أطباقك وأضفها إلى السلة، ثم أدخل بياناتك عند إتمام الطلب."],
        ["كم تبلغ رسوم التوصيل؟", "تظهر الرسوم في السلة قبل تأكيد الطلب."],
        ["كيف يمكنني الدفع؟", "الدفع نقداً عند الاستلام."],
      ]
    : [
        ["How do I place an order?", "Choose your dishes, add them to your cart, and enter your details at checkout."],
        ["How much is delivery?", "The delivery fee is shown in your cart before you place the order."],
        ["How can I pay?", "Pay in cash when your order is delivered."],
      ];

  return (
    <main>
      {/* HERO SECTION */}
      <section className="hero">
        <div className="hero-content">
          <span className="hero-badge">{t("badge")}</span>

          <h1>
            {t("heroTitle")}
            <br />
            <span>{t("heroHighlight")}</span>
          </h1>

          <p>{t("heroDescription")}</p>

          <a href="#menu" className="primary-button">
            {t("exploreMenu")}
            <ArrowRight size={19} />
          </a>

          <div className="hero-features">
            <span>
              <Truck size={17} />
              {t("delivery")}
            </span>

            <span>
              <Clock size={17} />
              {t("fresh")}
            </span>

            <span>
              <ShieldCheck size={17} />
              {t("secure")}
            </span>
          </div>
        </div>

        <div className="hero-image">
          <img
            src="/foodly-hero.jpg"
            alt={burgerPreview?.name || "Freshly prepared burger"}
          />

          <div className="floating-card">
            <span>🍽️</span>
            <div>
              <strong>Delicious food</strong>
              <small>Made with love</small>
            </div>
          </div>
          <div className="hero-delivery-badge">
            <span><Truck size={17} /></span>
            <div>
              <strong>25 min</strong>
              <small>{t("estimatedDelivery")}</small>
            </div>
          </div>
          <div className="hero-rating-badge">
            <Star size={17} fill="currentColor" />
            <div>
              <strong>{burgerPreview?.rating ? Number(burgerPreview.rating).toFixed(1) : "4.9"}</strong>
              <small>{t("averageRating")}</small>
            </div>
          </div>
        </div>
      </section>

      <div className="home-discovery-layout">
        <div className="home-discovery-main">

      {/* CATEGORIES SECTION */}
      <section className="categories section" id="menu">
        <div className="section-heading">
          <div>
            <span className="eyebrow">{t("restaurants")}</span>
            <h2>{t("categories")}</h2>
            <p>{t("categoriesDescription")}</p>
          </div>
        </div>

        <div className="category-grid">
          <button
            className={`category-card ${
              activeCategory === "All" ? "active" : ""
            }`}
            onClick={() => setActiveCategory("All")}
          >
            <span>🍽️</span>
            <strong>{allLabel}</strong>
          </button>

          {categories.map((category) => (
            <button
              className={`category-card ${
                activeCategory === category.id ? "active" : ""
              }`}
              key={category.id}
              onClick={() =>
                setActiveCategory(
                  activeCategory === category.id
                    ? "All"
                    : category.id
                )
              }
            >
              <span>{category.icon}</span>
              <strong>{category.name}</strong>
            </button>
          ))}
        </div>
      </section>

      {/* POPULAR PRODUCTS SECTION */}
      <section className="popular section" id="popular">
        <div className="section-heading">
          <div>
            <span className="eyebrow">FOODLY PICKS</span>
            <h2>{t("popular")}</h2>
            <p>{t("popularDescription")}</p>
          </div>

          <Link className="view-all" to="/menu">
            {t("viewAll")}
            <ArrowRight size={17} />
          </Link>
        </div>

        {/* SEARCH AND CART */}
        <div className="menu-toolbar">
          <div className="search-box">
            <Search size={18} />

            <input
              type="search"
              placeholder={searchPlaceholder}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <span className="cart-count">
            🛒 {cartCount} items
          </span>
        </div>

        {/* LOADING */}
        {loading && (
          <p className="empty-results">{loadingLabel}</p>
        )}

        {/* FALLBACK NOTICE */}
        {!loading && error && (
          <p className="empty-results">{error}</p>
        )}

        {/* PRODUCTS */}
        {!loading && (
          <>
            <div className="dish-grid">
              {filteredProducts.map((dish) => (
                <article
                  className="dish-card"
                  key={dish.id}
                  onClick={() => setSelectedProduct(dish)}
                  style={{ cursor: "pointer" }}
                >
                  <img
                    src={dish.image || "/food-placeholder.svg"}
                    alt={dish.name}
                    loading="lazy"
                    onError={(event) => {
                      const image = event.currentTarget;
                      const isLemonade = /lemonade|limonade|citronnade|ليمون/i.test(dish.name);

                      if (isLemonade && image.dataset.fallback !== "photo") {
                        image.dataset.fallback = "photo";
                        image.src = "https://images.unsplash.com/photo-1631308492942-3a713d7fd02e?auto=format&fit=crop&w=600&q=80";
                      } else {
                        image.onerror = null;
                        image.src = isLemonade
                          ? "/lemonade.svg"
                          : "/food-placeholder.svg";
                      }
                    }}
                  />

                  <div className="dish-info">
                    <span className="dish-category">
                      {dish.category}
                    </span>

                    {dish.rating && (
                      <div className="dish-rating" aria-label={`${Number(dish.rating).toFixed(1)} out of 5 stars`}>
                        <Star size={15} fill="currentColor" />
                        <strong>{Number(dish.rating).toFixed(1)}</strong>
                      </div>
                    )}

                    <div className="dish-title-row">
                      <h3>{dish.name}</h3>
                    </div>

                    <p className="dish-description">
                      {dish.description}
                    </p>

                    <div className="dish-bottom">
                      <strong>
                        {dish.price.toFixed(3)} DT
                      </strong>

                      <button
                        onClick={(event) => {
                          event.stopPropagation();
                          addToCart(dish);
                        }}
                        aria-label={`Add ${dish.name} to cart`}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <p className="empty-results">{emptyLabel}</p>
            )}
          </>
        )}

        {/* PRODUCT DETAILS POPUP */}
        {selectedProduct && (
          <ProductDetails
            product={selectedProduct}
            onClose={() => setSelectedProduct(null)}
          />
        )}
      </section>

        </div>

        <aside className="home-discovery-aside">
          <section className="featured-dishes-panel">
            <div className="showcase-panel-heading">
              <div>
                <span className="eyebrow">{t("handpicked")}</span>
                <h2>{t("popularToday")}</h2>
              </div>
              <a href="#popular" aria-label={t("viewAll")}><ArrowUpRight size={18} /></a>
            </div>
            <div className="featured-dishes-list">
              {featuredDishes.map((dish) => (
                <article className="featured-dish-card" key={dish.id}>
                  <button className="featured-dish-image" onClick={() => setSelectedProduct(dish)} aria-label={`${t("viewAll")}: ${dish.name}`}>
                    <img src={dish.image || "/food-placeholder.svg"} alt={dish.name} />
                    {dish.rating && <span><Star size={12} fill="currentColor" /> {Number(dish.rating).toFixed(1)}</span>}
                  </button>
                  <div className="featured-dish-info">
                    <span>{dish.category}</span>
                    <h3>{dish.name}</h3>
                    <div>
                      <strong>{Number(dish.price).toFixed(3)} DT</strong>
                      <button onClick={() => setSelectedProduct(dish)}>{t("orderNow")} <ArrowRight size={13} /></button>
                    </div>
                  </div>
                </article>
              ))}
              {featuredDishes.length === 0 && <p className="featured-empty">{loading ? loadingLabel : emptyLabel}</p>}
            </div>
          </section>

          <section className="welcome-offer" aria-labelledby="welcome-offer-title">
            <div className="welcome-offer-copy">
              <span><Percent size={13} /> {t("welcomeBadge")}</span>
              <h2 id="welcome-offer-title">{t("welcomeTitle")}</h2>
              <p>{t("welcomeDescription")}</p>
              <a href="#popular">{t("welcomeAction")} <ArrowRight size={15} /></a>
            </div>
            <img src={featuredDishes[0]?.image || "/food-placeholder.svg"} alt={featuredDishes[0]?.name || "Foodly welcome offer"} />
          </section>
        </aside>
      </div>

      <section className="app-promo" aria-labelledby="app-promo-title">
        <div className="app-promo-copy">
          <span className="app-promo-eyebrow"><Smartphone size={14} /> {t("appBadge")}</span>
          <h2 id="app-promo-title">{t("appHeadline")} <span>{t("appHeadlineHighlight")}</span></h2>
          <p>{t("appDescription")}</p>
          <div className="app-store-links">
            <span className="app-store-badge"><strong>{t("appStore")}</strong><small>{t("comingSoon")}</small></span>
            <span className="app-store-badge"><strong>{t("playStore")}</strong><small>{t("comingSoon")}</small></span>
          </div>
        </div>
        <div className="app-phone" aria-label={t("appBadge")}>
          <div className="app-phone-screen">
            <div className="app-phone-top"><span>9:41</span><span className="app-phone-signal" aria-hidden="true" /></div>
            <div className="app-phone-brand">
              <span className="app-phone-brand-icon"><Utensils size={11} /></span>
              <strong>FOODLY<span>.</span></strong>
              <span className="app-phone-cart"><ShoppingBag size={12} />{cartCount > 0 && <i>{cartCount}</i>}</span>
            </div>
            <div className="app-phone-greeting"><strong>{t("appGreeting")}</strong><small><Truck size={10} /> 25 min · {t("estimatedDelivery")}</small></div>
            <div className="app-phone-search"><Search size={11} aria-hidden="true" /> <span>{t("appSearch")}</span></div>
            <div className="app-phone-chips"><span>{allLabel}</span><span>Burgers</span><span>Pizza</span></div>
            <div className="app-phone-menu-heading"><strong>{t("popularToday")}</strong><Link to="/menu">{t("viewAll")}</Link></div>
            <div className="app-phone-featured-image">
              <img src="/foodly-hero.jpg" alt={burgerPreview?.name || "Flame-grilled burger featured in the FOODLY app preview"} />
              <span>20% OFF</span>
            </div>
            <div className="app-phone-dish"><span>{burgerPreview?.name || "Classic Smash Burger"}</span><strong>{burgerPreview ? `${Number(burgerPreview.price).toFixed(3)} DT` : "18.000 DT"}</strong></div>
            <div className="app-phone-product-meta">
              <span><Star size={10} fill="currentColor" /> {burgerPreview?.rating ? Number(burgerPreview.rating).toFixed(1) : "4.9"}</span>
              <span>{burgerPreview?.category || "Burgers"}</span>
              <button type="button" onClick={() => burgerPreview && addToCart(burgerPreview)} aria-label={`${t("addToCart")}: ${burgerPreview?.name || "Classic Smash Burger"}`}><Plus size={14} /></button>
            </div>
            <Link className="app-phone-order" to="/menu">{t("appBrowse")} <ArrowUpRight size={13} /></Link>
          </div>
        </div>
      </section>

      <section className="home-about section" id="about">
        <div className="home-about-copy">
          <span className="eyebrow">
            {language === "fr" ? "À PROPOS DE FOODLY" : language === "ar" ? "عن فودلي" : "ABOUT FOODLY"}
          </span>
          <h2>
            {language === "fr"
              ? "La bonne cuisine nous rassemble."
              : language === "ar"
              ? "الطعام الجيد يجمعنا."
              : "Good food brings people together."}
          </h2>
          <p>
            {language === "fr"
              ? "Nous préparons des plats savoureux avec des ingrédients frais et les livrons chez vous, simplement."
              : language === "ar"
              ? "نحضّر أطباقاً شهية بمكونات طازجة ونوصلها إلى منزلك بكل سهولة."
              : "We make ordering delicious meals easy, with fresh ingredients, great flavors, and convenient delivery."}
          </p>
          <Link to="/about" className="primary-button">
            {language === "fr" ? "Notre histoire" : language === "ar" ? "قصتنا" : "Read our story"}
            <ArrowRight size={18} />
          </Link>
        </div>
        <div className="home-about-points">
          <div><span>01</span><strong>{language === "fr" ? "Ingrédients frais" : language === "ar" ? "مكونات طازجة" : "Fresh ingredients"}</strong></div>
          <div><span>02</span><strong>{language === "fr" ? "Préparé avec soin" : language === "ar" ? "محضّر بعناية" : "Made with care"}</strong></div>
          <div><span>03</span><strong>{language === "fr" ? "Livraison pratique" : language === "ar" ? "توصيل مريح" : "Easy delivery"}</strong></div>
        </div>
      </section>

      <section className="home-faq section" id="faq">
        <div className="home-faq-inner">
          <div className="section-heading">
            <div>
              <span className="eyebrow">{language === "fr" ? "BESOIN D’AIDE ?" : language === "ar" ? "هل تحتاج إلى مساعدة؟" : "NEED A HAND?"}</span>
              <h2>{language === "fr" ? "Questions fréquentes" : language === "ar" ? "الأسئلة الشائعة" : "Frequently asked questions"}</h2>
              <p>{language === "fr" ? "Les réponses aux questions les plus courantes." : language === "ar" ? "إجابات عن أكثر الأسئلة شيوعاً." : "Quick answers to common ordering questions."}</p>
            </div>
          </div>
          <div className="faq-list">
            {faqPreview.map(([question, answer]) => (
              <details className="faq-item" key={question}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
          <Link to="/faq" className="home-faq-link">
            {language === "fr" ? "Voir toutes les réponses" : language === "ar" ? "عرض جميع الإجابات" : "View all answers"}
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </main>
  );
}

export default Home;
