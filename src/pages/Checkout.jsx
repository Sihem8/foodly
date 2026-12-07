
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  Phone,
  User,
  ShoppingBag,
} from "lucide-react";

import { useCart } from "../context/CartContext";
import { useLanguage } from "../context/LanguageContext";
import { supabase } from "../lib/supabase";

function Checkout() {
  const { cart, cartTotal, clearCart } = useCart();
  const { language } = useLanguage();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    phone: "",
    governorate: "",
    city: "",
    address: "",
    notes: "",
    promoCode: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const deliveryFee = 7;
  const promoApplied = form.promoCode.trim().toUpperCase() === "FOODLY20";
  const discountAmount = promoApplied
    ? Math.round(cartTotal * 0.2 * 1000) / 1000
    : 0;
  const total = cartTotal - discountAmount + deliveryFee;

  const updateForm = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (cart.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    if (!/^[2459]\d{7}$/.test(form.phone)) {
      setError("Please enter a valid 8-digit Tunisian phone number.");
      return;
    }

    if (form.promoCode.trim() && !promoApplied) {
      setError("That promo code is not valid.");
      return;
    }

    setLoading(true);

    try {
      const orderItems = cart.map((item) => ({
        product_id: item.id,
        quantity: Number(item.quantity),
        size: item.size || "regular",
        addons: (item.addons || []).map((addon) => addon.id),
        instructions: item.instructions || "",
      }));

      const { data: orderId, error: orderError } = await supabase.rpc(
        "place_foodly_order",
        {
          p_customer_name: form.name.trim(),
          p_customer_phone: form.phone,
          p_governorate: form.governorate,
          p_city: form.city.trim(),
          p_address: form.address.trim(),
          p_notes: form.notes.trim(),
          p_items: orderItems,
          p_promo_code: promoApplied ? "FOODLY20" : "",
        }
      );

      if (orderError) {
        throw orderError;
      }

      if (!orderId) {
        throw new Error("The order was not saved. Please try again.");
      }

      const savedOrder = {
        id: orderId,
        ...form,
        items: cart,
        discountAmount,
        total,
        payment: "Cash on Delivery",
        date: new Date().toISOString(),
      };

      localStorage.setItem(
        "foodly-last-order",
        JSON.stringify(savedOrder)
      );
      window.dispatchEvent(new Event("foodly-order-saved"));

      clearCart();
      navigate("/confirmation");
    } catch (err) {
      console.error("Order submission error:", err);
      setError(
        err.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <main className="checkout-page">
        <h2>Your cart is empty</h2>
        <Link to="/">Back to menu</Link>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <Link to="/cart" className="back-link">
        <ArrowLeft size={18} /> Back to cart
      </Link>

      <div className="checkout-heading">
        <span>FOODLY CHECKOUT</span>
        <h1>Complete your order</h1>
        <p>Just a few details and your food is on its way.</p>
      </div>

      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={handleSubmit}>
          <h2><User size={20} /> Contact information</h2>

          <label htmlFor="customer-name">Full name</label>
          <input
            id="customer-name"
            name="name"
            value={form.name}
            onChange={updateForm}
            placeholder="Your full name"
            autoComplete="name"
            minLength={2}
            maxLength={100}
            required
          />

          <label htmlFor="customer-phone">Phone number</label>
          <input
            id="customer-phone"
            name="phone"
            value={form.phone}
            onChange={updateForm}
            placeholder="8-digit Tunisian number"
            type="tel"
            autoComplete="tel-national"
            inputMode="numeric"
            pattern="[2459][0-9]{7}"
            maxLength={8}
            required
          />

          <h2><MapPin size={20} /> Delivery address</h2>

          <label htmlFor="customer-governorate">Governorate</label>
          <select
            id="customer-governorate"
            name="governorate"
            value={form.governorate}
            onChange={updateForm}
            required
          >
            <option value="">Choose governorate</option>
            {[
              "Tunis", "Ariana", "Ben Arous", "Manouba",
              "Nabeul", "Sousse", "Monastir", "Sfax",
              "Bizerte", "Beja", "Jendouba", "Kef",
              "Siliana", "Zaghouan", "Kairouan",
              "Kasserine", "Sidi Bouzid", "Gabes",
              "Medenine", "Tataouine", "Gafsa",
              "Tozeur", "Kebili", "Mahdia"
            ].map((gov) => (
              <option key={gov} value={gov}>{gov}</option>
            ))}
          </select>

          <label htmlFor="customer-city">City / Delegation</label>
          <input
            id="customer-city"
            name="city"
            value={form.city}
            onChange={updateForm}
            placeholder="Your city"
            autoComplete="address-level2"
            maxLength={100}
            required
          />

          <label htmlFor="customer-address">Full address</label>
          <textarea
            id="customer-address"
            name="address"
            value={form.address}
            onChange={updateForm}
            placeholder="Street, building, apartment..."
            autoComplete="street-address"
            maxLength={300}
            required
          />

          <label htmlFor="delivery-notes">Delivery notes (optional)</label>
          <textarea
            id="delivery-notes"
            name="notes"
            value={form.notes}
            onChange={updateForm}
            placeholder="Any additional instructions?"
            maxLength={500}
          />

          <label htmlFor="promo-code">Promo code</label>
          <input
            id="promo-code"
            name="promoCode"
            value={form.promoCode}
            onChange={updateForm}
            placeholder="FOODLY20"
            autoCapitalize="characters"
            maxLength={30}
            aria-describedby="promo-code-hint"
          />
          <small id="promo-code-hint" className="promo-code-hint">
            {promoApplied
              ? "20% welcome discount applied to your food subtotal."
              : "Get 20% off your first order with FOODLY20."}
          </small>

          <h2><Phone size={20} /> Payment method</h2>

          <div className="payment-option">
            <strong>Cash on Delivery</strong>
            <p>Pay when your order arrives.</p>
          </div>

          {error && (
            <p className="checkout-error" role="alert">{error}</p>
          )}

          <button
            type="submit"
            className="checkout-button"
            disabled={loading}
          >
            {loading
              ? "Saving your order..."
              : `Place order · ${total.toFixed(3)} DT`}
          </button>
        </form>

        <aside className="checkout-summary">
          <h2><ShoppingBag size={20} /> Your order</h2>

          {cart.map((item) => (
            <div className="summary-row" key={item.cartKey || item.id}>
              <span>
                {item.name} · {item.sizeLabel || "Regular"} × {item.quantity}
                {item.addons?.length > 0 && <small className="checkout-item-note">{item.addons.map((addon) => addon.label).join(", ")}</small>}
                {item.instructions && <small className="checkout-item-note">{item.instructions}</small>}
              </span>
              <strong>
                {((item.price + (Number(item.priceModifier) || 0)) * item.quantity).toFixed(3)} DT
              </strong>
            </div>
          ))}

          {discountAmount > 0 && (
            <div className="summary-row checkout-discount-row">
              <span>Welcome discount (20%)</span>
              <strong>−{discountAmount.toFixed(3)} DT</strong>
            </div>
          )}

          <div className="summary-row">
            <span>Delivery</span>
            <strong>{deliveryFee.toFixed(3)} DT</strong>
          </div>

          <div className="summary-total">
            <span>Total</span>
            <strong>{total.toFixed(3)} DT</strong>
          </div>
        </aside>
      </div>
    </main>
  );
}

export default Checkout;
