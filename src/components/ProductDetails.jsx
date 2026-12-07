
import { useEffect, useState } from "react";
import { X, Minus, Plus, ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useLanguage } from "../context/LanguageContext";

function ProductDetails({ product, onClose }) {
  const { addToCart } = useCart();
  const { language } = useLanguage();

  const [quantity, setQuantity] = useState(1);
  const [size, setSize] = useState("regular");
  const [addons, setAddons] = useState([]);
  const [instructions, setInstructions] = useState("");

  useEffect(() => {
    setQuantity(1);
    setSize("regular");
    setAddons([]);
    setInstructions("");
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
  const customText = language === "fr"
    ? { size: "Taille de la portion", regular: "Normale", large: "Grande", extraLarge: "Très grande", instructions: "Instructions spéciales", instructionsHint: "Allergies ou préférences de préparation (facultatif)", included: "Inclus", addons: "Suppléments", cheese: "Supplément fromage", sauce: "Sauce supplémentaire", jalapenos: "Jalapeños" }
    : language === "ar"
    ? { size: "\u062d\u062c\u0645 \u0627\u0644\u062d\u0635\u0629", regular: "\u0639\u0627\u062f\u064a", large: "\u0643\u0628\u064a\u0631", extraLarge: "\u0643\u0628\u064a\u0631 \u062c\u062f\u0627\u064b", instructions: "\u0645\u0644\u0627\u062d\u0638\u0627\u062a \u062e\u0627\u0635\u0629", instructionsHint: "\u062d\u0633\u0627\u0633\u064a\u0629 \u0623\u0648 \u0637\u0644\u0628\u0627\u062a \u062a\u062d\u0636\u064a\u0631 (\u0627\u062e\u062a\u064a\u0627\u0631\u064a)", included: "\u0645\u0636\u0645\u0646", addons: "\u0625\u0636\u0627\u0641\u0627\u062a", cheese: "\u062c\u0628\u0646 \u0625\u0636\u0627\u0641\u064a", sauce: "\u0635\u0644\u0635\u0629 \u0625\u0636\u0627\u0641\u064a\u0629", jalapenos: "\u0647\u0627\u0644\u0627\u0628\u064a\u0646\u0648" }
    : { size: "Serving size", regular: "Regular", large: "Large", extraLarge: "Extra large", instructions: "Special instructions", instructionsHint: "Allergies or preparation requests (optional)", included: "Included", addons: "Add-ons", cheese: "Extra cheese", sauce: "Extra sauce", jalapenos: "Jalapeños" };
  const availableAddons = /burger|pizza|pasta|sandwich|pâte|pates/i.test(product.category || "")
    ? [
        { id: "extra_cheese", label: customText.cheese, price: 1.5 },
        { id: "extra_sauce", label: customText.sauce, price: 0.8 },
        { id: "jalapenos", label: customText.jalapenos, price: 0.7 },
      ]
    : [];
  const sizeOptions = {
    regular: { label: customText.regular, priceModifier: 0 },
    large: { label: customText.large, priceModifier: 3 },
    extra_large: { label: customText.extraLarge, priceModifier: 5 },
  };
  const selectedSize = sizeOptions[size];
  const selectedAddons = availableAddons.filter((addon) => addons.includes(addon.id));
  const addonTotal = selectedAddons.reduce((sum, addon) => sum + addon.price, 0);
  const unitPrice = product.price + selectedSize.priceModifier + addonTotal;
  const total = unitPrice * quantity;

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart(product, {
        size,
        sizeLabel: selectedSize.label,
        priceModifier: selectedSize.priceModifier + addonTotal,
        addons: selectedAddons.map((addon) => ({
          id: addon.id,
          label: addon.label,
          priceModifier: addon.price,
        })),
        instructions,
      });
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
            {unitPrice.toFixed(3)} DT
          </strong>

          <fieldset className="product-customization-group">
            <legend>{customText.size}</legend>
            <div className="product-size-options">
              {Object.entries(sizeOptions).map(([value, option]) => (
                <label
                  className={`product-size-option ${size === value ? "selected" : ""}`}
                  key={value}
                >
                  <input
                    type="radio"
                    name={`size-${product.id}`}
                    value={value}
                    checked={size === value}
                    onChange={() => setSize(value)}
                  />
                  <span>{option.label}</span>
                  <strong>
                    {option.priceModifier > 0
                      ? `+${option.priceModifier.toFixed(3)} DT`
                      : customText.included}
                  </strong>
                </label>
              ))}
            </div>
          </fieldset>

          {availableAddons.length > 0 && (
            <fieldset className="product-customization-group">
              <legend>{customText.addons}</legend>
              <div className="product-size-options">
                {availableAddons.map((addon) => (
                  <label
                    className={`product-addon-option ${addons.includes(addon.id) ? "selected" : ""}`}
                    key={addon.id}
                  >
                    <input
                      type="checkbox"
                      checked={addons.includes(addon.id)}
                      onChange={() => setAddons((current) =>
                        current.includes(addon.id)
                          ? current.filter((id) => id !== addon.id)
                          : [...current, addon.id]
                      )}
                    />
                    <span>{addon.label}</span>
                    <strong>+{addon.price.toFixed(3)} DT</strong>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          <label className="product-instructions-label" htmlFor={`instructions-${product.id}`}>
            {customText.instructions}
          </label>
          <textarea
            id={`instructions-${product.id}`}
            className="product-instructions"
            value={instructions}
            onChange={(event) => setInstructions(event.target.value)}
            placeholder={customText.instructionsHint}
            maxLength={160}
            rows={3}
          />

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
