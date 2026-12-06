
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
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const deliveryFee = 7;
  const total = cartTotal + deliveryFee;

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

    setLoading(true);

    try {
      const orderItems = cart.map((item) => ({
        product_id: item.id,
        quantity: Number(item.quantity),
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
        total,
        payment: "Cash on Delivery",
        date: new Date().toISOString(),
      };

      localStorage.setItem(
        "foodly-last-order",
        JSON.stringify(savedOrder)
      );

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

          <label>Full name</label>
          <input
            name="name"
            value={form.name}
            onChange={updateForm}
            placeholder="Your full name"
            required
          />

          <label>Phone number</label>
          <input
            name="phone"
            value={form.phone}
            onChange={updateForm}
            placeholder="8-digit Tunisian number"
            inputMode="numeric"
            maxLength={8}
            required
          />

          <h2><MapPin size={20} /> Delivery address</h2>

          <label>Governorate</label>
          <select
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

          <label>City / Delegation</label>
          <input
            name="city"
            value={form.city}
            onChange={updateForm}
            placeholder="Your city"
            required
          />

          <label>Full address</label>
          <textarea
            name="address"
            value={form.address}
            onChange={updateForm}
            placeholder="Street, building, apartment..."
            required
          />

          <label>Delivery notes (optional)</label>
          <textarea
            name="notes"
            value={form.notes}
            onChange={updateForm}
            placeholder="Any additional instructions?"
          />

          <h2><Phone size={20} /> Payment method</h2>

          <div className="payment-option">
            <strong>Cash on Delivery</strong>
            <p>Pay when your order arrives.</p>
          </div>

          {error && (
            <p className="checkout-error">{error}</p>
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
            <div className="summary-row" key={item.id}>
              <span>{item.name} × {item.quantity}</span>
              <strong>
                {(item.price * item.quantity).toFixed(3)} DT
              </strong>
            </div>
          ))}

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
