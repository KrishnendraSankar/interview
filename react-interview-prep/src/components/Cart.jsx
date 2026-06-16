import React, { useContext } from "react";
import CartContext from "../context/CartContext";

const Cart = () => {
  const { cartItems, addToCart, removeFromCart, addItem, removeItem } =
    useContext(CartContext);
  console.log("CART ITEMS IN CART COMPONENT : ", cartItems);
  return (
    <div>
      <h2>Cart</h2>
      <ul>
        {cartItems.map((item) => (
          <div key={item.id}>
            {item.name} : {item.quantity} -{" "}
            <button onClick={() => addItem(item.id)}>Add</button> -{" "}
            <button onClick={() => removeItem(item.id)}>Remove</button>
          </div>
        ))}
      </ul>
    </div>
  );
};

export default Cart;
