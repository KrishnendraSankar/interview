import React from "react";
import ProductList from "./ProductList";
import Cart from "./Cart";
import CartProvider from "../context/CartProvider";

const Ecommerce = () => {
  return (
    <>
      <CartProvider>
        <ProductList />
        <Cart />
      </CartProvider>
    </>
  );
};

export default Ecommerce;
