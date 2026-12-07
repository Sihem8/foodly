
import { ArrowLeft, Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useLanguage } from "../context/LanguageContext";

function Cart() {
  const {
    cart,
    updateQuantity,
    removeFromCart,
    cartTotal,
  } = useCart();

  const { language } = useLanguage();

  const deliveryFee = cart.length > 0 ? 7 : 0;
  const total = cartTotal + deliveryFee;

  const formatPrice = (price) =>
    `${price.toFixed(3)} DT`;

  return (
    <main className="cart-page">
      <div className="cart-header">
        <Link to="/" className="back-link">
          <ArrowLeft size={18} />
          {language === "ar" ? "العودة" : language === "fr" ? "Retour" : "Back to menu"}
        </Link>

        <span className="eyebrow">FOODLY ORDER</span>
        <h1>
          {language === "ar" ? "سلة التسوق" : language === "fr" ? "Votre panier" : "Your Cart"}
        </h1>
        <p>
          {language === "ar"
            ? "راجع طلبك قبل المتابعة"
            : language === "fr"
            ? "Vérifiez votre commande avant de continuer."
            : "Review your order before checking out."}
        </p>
      </div>

      {cart.length === 0 ? (
        <div className="empty-cart">
          <ShoppingBag size={55} />
          <h2>
            {language === "ar" ? "سلتك فارغة" : language === "fr" ? "Votre panier est vide" : "Your cart is empty"}
          </h2>
          <p>
            {language === "ar" ? "اكتشف أطباقنا اللذيذة!" : language === "fr" ? "Découvrez nos délicieux plats !" : "Discover our delicious dishes!"}
          </p>
          <Link to="/" className="primary-button">
            {language === "ar" ? "اكتشف القائمة" : language === "fr" ? "Explorer le menu" : "Explore menu"}
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <section className="cart-items">
            <div className="cart-items-heading">
              <h2>
                {language === "ar" ? "عناصر الطلب" : language === "fr" ? "Articles commandés" : "Order items"}
              </h2>
              <span>{cart.reduce((count, item) => count + item.quantity, 0)} items</span>
            </div>

            {cart.map((item) => (
              <article className="cart-item" key={item.cartKey || item.id}>
                <img src={item.image} alt={item.name} />

                <div className="cart-item-info">
                  <h3>{item.name}</h3>
                  <span>{item.category}</span>
                  <strong>{formatPrice(item.price + (Number(item.priceModifier) || 0))}</strong>
                  <span className="cart-item-customization">
                    {item.sizeLabel || "Regular"}
                  </span>
                  {item.addons?.length > 0 && (
                    <span className="cart-item-customization">
                      {item.addons.map((addon) => addon.label).join(", ")}
                    </span>
                  )}
                  {item.instructions && (
                    <span className="cart-item-customization">{item.instructions}</span>
                  )}

                  <div className="quantity-control">
                    <button
                      onClick={() => updateQuantity(item.cartKey || item.id, -1)}
                      aria-label={`Decrease quantity of ${item.name}`}
                    >
                      <Minus size={15} />
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      onClick={() => updateQuantity(item.cartKey || item.id, 1)}
                      aria-label={`Increase quantity of ${item.name}`}
                    >
                      <Plus size={15} />
                    </button>
                  </div>
                </div>

                <div className="cart-item-end">
                  <strong>{formatPrice((item.price + (Number(item.priceModifier) || 0)) * item.quantity)}</strong>
                  <button
                    className="remove-button"
                    onClick={() => removeFromCart(item.cartKey || item.id)}
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </article>
            ))}
          </section>

          <aside className="order-summary">
            <h2>
              {language === "ar" ? "ملخص الطلب" : language === "fr" ? "Résumé de la commande" : "Order Summary"}
            </h2>

            <div className="summary-row">
              <span>{language === "ar" ? "المجموع الفرعي" : language === "fr" ? "Sous-total" : "Subtotal"}</span>
              <strong>{formatPrice(cartTotal)}</strong>
            </div>

            <div className="summary-row">
              <span>{language === "ar" ? "التوصيل" : language === "fr" ? "Livraison" : "Delivery fee"}</span>
              <strong>{formatPrice(deliveryFee)}</strong>
            </div>

            <div className="summary-divider" />

            <div className="summary-row total-row">
              <span>{language === "ar" ? "الإجمالي" : language === "fr" ? "Total" : "Total"}</span>
              <strong>{formatPrice(total)}</strong>
            </div>

            <Link to="/checkout" className="checkout-button">
              {language === "ar" ? "متابعة الطلب" : language === "fr" ? "Passer la commande" : "Proceed to checkout"}
            </Link>

            <p className="payment-note">
              🔒 {language === "ar" ? "الدفع عند الاستلام" : language === "fr" ? "Paiement à la livraison" : "Cash on delivery available"}
            </p>
          </aside>
        </div>
      )}
    </main>
  );
}

export default Cart;
