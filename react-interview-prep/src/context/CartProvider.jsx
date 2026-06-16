import CartContext from "./CartContext";
import React, { useState } from "react";

const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const addToCart = (product) => {
    const existingItem = cartItems.find((item) => item.id === product.id);
    if (existingItem) {
      setCartItems(
        cartItems.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        )
      );
    } else {
      setCartItems([...cartItems, { ...product, quantity: 1 }]);
    }
  };
  const removeFromCart = (itemid) => {
    setCartItems(cartItems.filter((item) => item.id !== itemid));
  };
  const addItem = (itemid) => {
    const existingItem = cartItems.find((item) => item.id === itemid);
    if (existingItem) {
      setCartItems(
        cartItems.map((item) =>
          item.id === itemid ? { ...item, quantity: item.quantity + 1 } : item,
        ),
      );
    }
  };
  const removeItem = (itemid) => {
    const existingItem = cartItems.find((item) => item.id === itemid);
    if (existingItem.quantity === 1) {
      removeFromCart(itemid);
    } else {
      setCartItems(
        cartItems.map((item) =>
          item.id === itemid ? { ...item, quantity: item.quantity - 1 } : item,
        ),
      );
    }
  };
  return (
    <CartContext.Provider
      value={{ cartItems, addToCart, removeFromCart, addItem, removeItem }}
    >
      {children}
    </CartContext.Provider>
  );
};

export default CartProvider;
