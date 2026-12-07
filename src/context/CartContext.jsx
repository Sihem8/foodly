
import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext(null);
const CART_STORAGE_KEY = "foodly-cart";

function loadCart() {
  try {
    const storedCart = localStorage.getItem(CART_STORAGE_KEY);
    const parsedCart = storedCart ? JSON.parse(storedCart) : [];
    return Array.isArray(parsedCart)
      ? parsedCart.map((item) => ({
          ...item,
          size: item.size || "regular",
          sizeLabel: item.sizeLabel || "Regular",
          priceModifier: Number(item.priceModifier) || 0,
          addons: Array.isArray(item.addons) ? item.addons : [],
          instructions: item.instructions || "",
          cartKey: item.cartKey || `${item.id}-regular`,
        }))
      : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState(loadCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Keep cart interactions available if browser storage is blocked.
    }
  }, [cart]);

  // Add product to cart
  const addToCart = (product, customization = {}) => {
    const item = {
      ...product,
      size: customization.size || "regular",
      sizeLabel: customization.sizeLabel || "Regular",
      priceModifier: Number(customization.priceModifier) || 0,
      addons: Array.isArray(customization.addons) ? customization.addons : [],
      instructions: customization.instructions?.trim() || "",
    };
    const addonSignature = item.addons.map((addon) => addon.id).sort().join(",");
    const cartKey = `${product.id}-${item.size}-${addonSignature}-${encodeURIComponent(item.instructions)}`;

    setCart((current) => {
      const existing = current.find(
        (cartItem) =>
          cartItem.cartKey === cartKey &&
          cartItem.instructions === item.instructions
      );

      if (existing) {
        return current.map((item) =>
          item.cartKey === existing.cartKey &&
          item.instructions === existing.instructions
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...current, { ...item, cartKey, quantity: 1 }];
    });
  };

  // Update product quantity
  const updateQuantity = (id, amount) => {
    setCart((current) =>
      current
        .map((item) =>
          (item.cartKey || item.id) === id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // Remove product from cart
  const removeFromCart = (id) => {
    setCart((current) =>
      current.filter((item) => (item.cartKey || item.id) !== id)
    );
  };

  // Clear the entire cart
  const clearCart = () => {
    setCart([]);
  };

  // Total number of products
  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Total price
  const cartTotal = cart.reduce(
    (total, item) =>
      total + (item.price + (Number(item.priceModifier) || 0)) * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        cartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
