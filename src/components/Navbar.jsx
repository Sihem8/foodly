import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Menu, PackageCheck, ShoppingBag, Utensils, X } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { useCart } from "../context/CartContext";

function Navbar() {
  const { language, changeLanguage, t } = useLanguage();
  const { cartCount } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [lastOrderId, setLastOrderId] = useState("");

  useEffect(() => {
    const syncLastOrder = () => {
      try {
        const savedOrder = JSON.parse(localStorage.getItem("foodly-last-order") || "null");
        setLastOrderId(savedOrder?.id || "");
      } catch {
        setLastOrderId("");
      }
    };

    syncLastOrder();
    window.addEventListener("foodly-order-saved", syncLastOrder);
    window.addEventListener("storage", syncLastOrder);
    return () => {
      window.removeEventListener("foodly-order-saved", syncLastOrder);
      window.removeEventListener("storage", syncLastOrder);
    };
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <Link to="/" className="logo" onClick={closeMenu}>
        <span className="logo-icon">
          <Utensils size={22} />
        </span>
        FOODLY<span className="logo-dot">.</span>
      </Link>

      <nav className={`nav-links${menuOpen ? " is-open" : ""}`}>
        <Link to="/" onClick={closeMenu}>{t("home")}</Link>
        <Link to="/menu" onClick={closeMenu}>{t("menu")}</Link>
        {lastOrderId && (
          <Link className="nav-track-order-mobile" to={`/track-order/${lastOrderId}`} onClick={closeMenu}>
            <PackageCheck size={16} /> {t("trackOrder")}
          </Link>
        )}
        <Link to="/#about" onClick={closeMenu}>{t("about")}</Link>
        <Link to="/contact" onClick={closeMenu}>{t("contact")}</Link>
        <Link to="/#faq" onClick={closeMenu}>
          {language === "ar" ? "الأسئلة الشائعة" : "FAQ"}
        </Link>
      </nav>

      <div className="nav-actions">
        <select
          value={language}
          onChange={(event) => changeLanguage(event.target.value)}
          className="language-select"
          aria-label="Choose language"
        >
          <option value="fr">FR</option>
          <option value="en">EN</option>
          <option value="ar">AR</option>
        </select>

        {lastOrderId && (
          <Link className="nav-track-order" to={`/track-order/${lastOrderId}`} onClick={closeMenu}>
            <PackageCheck size={17} /> <span>{t("trackOrder")}</span>
          </Link>
        )}

        <Link to="/cart" className="cart-button" onClick={closeMenu}>
          <ShoppingBag size={18} />
          <span>{t("orderNow")}</span>
          {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
        </Link>
      </div>

      <button
        type="button"
        className="mobile-menu-toggle"
        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((open) => !open)}
      >
        {menuOpen ? <X size={22} /> : <Menu size={22} />}
      </button>
    </header>
  );
}

export default Navbar;
