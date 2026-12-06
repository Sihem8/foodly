
import { useEffect, useState } from "react";
import { X, Minus, Plus, ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useLanguage } from "../context/LanguageContext";

function ProductDetails({ product, onClose }) {
  const { addToCart } = useCart();
  const { language } = useLanguage();

  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [product, onClose]);

  if (!product) return null;

  const labels = {
    en: {
      close: "Close",
      quantity: "Quantity",
      add: "Add to cart",
      total: "Total",
    },
    fr: {
      close: "Fermer",
      quantity: "Quantité",
      add: "Ajouter au panier",
      total: "Total",
    },
    ar: {
      close: "إغلاق",
      quantity: "الكمية",
      add: "أضف إلى السلة",
      total: "المجموع",
    },
  };

  const text = labels[language] || labels.en;
  const total = product.price * quantity;

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }

    onClose();
  };

  return (
    <div
      className="product-modal-overlay"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="product-modal"
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
        dir={language === "ar" ? "rtl" : "ltr"}
        onClick={(event) => event.stopPropagation()}
      >
        <button
          className="product-modal-close"
          onClick={onClose}
          aria-label={text.close}
        >
          <X size={21} />
        </button>

        <div className="product-modal-image">
          <img
            src={product.image || "/food-placeholder.svg"}
            alt={product.name}
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = "/food-placeholder.svg";
            }}
          />
        </div>

        <div className="product-modal-info">
          <span className="dish-category">
            {product.category}
          </span>

          <h2>{product.name}</h2>

          <p>{product.description}</p>

          <strong className="product-modal-price">
            {product.price.toFixed(3)} DT
          </strong>

          <div className="product-modal-quantity">
            <span>{text.quantity}</span>

            <div className="quantity-control">
              <button
                onClick={() =>
                  setQuantity((current) => Math.max(1, current - 1))
                }
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
              >
                <Minus size={16} />
              </button>

              <strong>{quantity}</strong>

              <button
                onClick={() =>
                  setQuantity((current) => current + 1)
                }
                aria-label="Increase quantity"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          <button
            className="product-modal-add"
            onClick={handleAddToCart}
          >
            <ShoppingBag size={19} />
            <span>{text.add}</span>
            <strong>{total.toFixed(3)} DT</strong>
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductDetails;
