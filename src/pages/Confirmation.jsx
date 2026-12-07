
import { Link, Navigate } from "react-router-dom";
import { CheckCircle2, Package, MapPin, Clock } from "lucide-react";

function Confirmation() {
  const savedOrder = localStorage.getItem("foodly-last-order");

  if (!savedOrder) {
    return <Navigate to="/" replace />;
  }

  const order = JSON.parse(savedOrder);

  const orderNumber = `FD-${String(order.id).slice(0, 8).toUpperCase()}`;

  return (
    <main className="confirmation-page">
      <div className="confirmation-card">

        <div className="success-icon">
          <CheckCircle2 size={55} />
        </div>

        <span className="confirmation-label">FOODLY ORDER</span>

        <h1>Order confirmed!</h1>

        <p className="confirmation-description">
          Thank you, {order.name}! Your order has been successfully placed.
        </p>

        <div className="order-number">
          <span>ORDER REFERENCE</span>
          <strong>{orderNumber}</strong>
        </div>

        <div className="confirmation-details">
          <div className="confirmation-detail">
            <MapPin size={21} />
            <div>
              <strong>Delivery address</strong>
              <p>{order.address}, {order.city}, {order.governorate}</p>
            </div>
          </div>

          <div className="confirmation-detail">
            <Package size={21} />
            <div>
              <strong>Payment method</strong>
              <p>Cash on Delivery</p>
            </div>
          </div>

          <div className="confirmation-detail">
            <Clock size={21} />
            <div>
              <strong>Order status</strong>
              <p>Waiting for restaurant confirmation</p>
            </div>
          </div>
        </div>

        <div className="confirmed-items">
          <h2>Your order</h2>

          {order.items.map((item) => (
            <div className="confirmed-item" key={item.cartKey || item.id}>
              <span>
                {item.name} · {item.sizeLabel || "Regular"} × {item.quantity}
                {item.addons?.length > 0 && <small className="confirmation-item-note">{item.addons.map((addon) => addon.label).join(", ")}</small>}
                {item.instructions && <small className="confirmation-item-note">{item.instructions}</small>}
              </span>
              <strong>
                {((item.price + (Number(item.priceModifier) || 0)) * item.quantity).toFixed(3)} DT
              </strong>
            </div>
          ))}
        </div>

        {order.discountAmount > 0 && (
          <div className="confirmed-discount-row">
            <span>First order offer · 20%</span>
            <strong>−{order.discountAmount.toFixed(3)} DT</strong>
          </div>
        )}

        <div className="confirmed-total">
          <span>Total to pay</span>
          <strong>{order.total.toFixed(3)} DT</strong>
        </div>

        <p className="confirmation-note">
          The restaurant will contact you to confirm your order.
        </p>

        <Link to={`/track-order/${order.id}`} className="continue-shopping">
          Track your order
        </Link>

        <Link to="/menu" className="continue-shopping continue-shopping-secondary">
          Back to menu
        </Link>

      </div>
    </main>
  );
}

export default Confirmation;
