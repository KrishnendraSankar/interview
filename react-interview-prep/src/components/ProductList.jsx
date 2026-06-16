import React, { useContext, useEffect, useState } from "react";
import products from "../data/products.json";
import CartContext from "../context/CartContext";

const ProductList = () => {
  const { addToCart, cartItems } = useContext(CartContext);
  const [selectedBrand, setSelectedBrand] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [filteredProducts, setFilteredProducts] = useState([]);

  useEffect(() => {
    setFilteredProducts(products.products);
    if (selectedBrand) {
      setFilteredProducts((prev) =>
        prev.filter((product) => product.brand === selectedBrand),
      );
    }
    if (selectedCategory) {
      setFilteredProducts((prev) =>
        prev.filter((product) => product.category === selectedCategory),
      );
    }
    console.log("FILTERED PRODUCTS: ", filteredProducts);
  }, [selectedBrand, selectedCategory]);

  const handleAddToCart = (product) => {
    addToCart(product);
  };
  console.log("CART ITEMS: ", cartItems);
  return (
    <div>
      <div>Product List</div>
      <div>
        <div>Filters</div>
        <select
          value={selectedBrand}
          onChange={(e) => setSelectedBrand(e.target.value)}
        >
          <option value="">Select Brand</option>
          <option value="Brand1">Brand 1</option>
          <option value="Brand2">Brand 2</option>
        </select>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="">Select Category</option>
          <option value="Category1">Category 1</option>
          <option value="Category2">Category 2</option>
        </select>
      </div>

      <ul>
        {filteredProducts.map((product) => (
          <div key={product.id}>
            <span>{product.name}</span>
            <span> - ${product.price.toFixed(2)}</span>
            <button onClick={() => handleAddToCart(product)}>
              Add to Cart
            </button>
          </div>
        ))}
      </ul>
    </div>
  );
};

export default ProductList;
