
import { useState } from "react";
import "./App.css";

const products = [
  {
    id: 1,
    name: "Fresh Kallu",
    telugu: "తాటి కల్లు",
    price: 50,
    category: "Kallu",
    image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=600"
  },
  {
    id: 2,
    name: "Palm Kallu",
    telugu: "ఈత కల్లు",
    price: 60,
    category: "Kallu",
    image: "https://images.unsplash.com/photo-1513558161293-cfaf765edfd4?w=600"
  },
  {
    id: 3,
    name: "Cool Drinks",
    telugu: "కూల్ డ్రింక్స్",
    price: 30,
    category: "Cool Drinks",
    image: "https://images.unsplash.com/photo- soda"
  },
  {
    id: 4,
    name: "Fresh Juice",
    telugu: "ఫ్రూట్ జ్యూస్",
    price: 40,
    category: "Cool Drinks",
    image: "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=600"
  }
];

function App() {
  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState([]);

  const filteredProducts =
    category === "All"
      ? products
      : products.filter((product) => product.category === category);

  function addToCart(product) {
    setCart((oldCart) => [...oldCart, product]);
  }

  return (
    <div className="app">
      <header className="navbar">
        <div className="logo">🌴 Mana Kallu</div>
        <div className="cart">🛒 Cart ({cart.length})</div>
      </header>

      <section className="hero">
        <p className="tag">WELCOME TO MANA KALLU</p>
        <h1>Your Favourite Drinks,<br />At Your Doorstep!</h1>
        <p>Explore our drinks collection.</p>
        <button
          onClick={() =>
            document.getElementById("products").scrollIntoView()
          }
        >
          Explore Drinks
        </button>
      </section>

      <section id="products" className="products-section">
        <h2>Our Drinks</h2>
        <p className="subtitle">Choose your favourite drink</p>

        <div className="categories">
          {["All", "Kallu", "Cool Drinks"].map((item) => (
            <button
              key={item}
              className={category === item ? "active" : ""}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="products">
          {filteredProducts.map((product) => (
            <div className="product-card" key={product.id}>
              <img
                className="product-image"
                src={product.image}
                alt={product.name}
              />

              <h3>{product.name}</h3>
              <p>{product.telugu}</p>
              <h3>₹{product.price}</h3>

              <button onClick={() => addToCart(product)}>
                + Add to Cart
              </button>
            </div>
          ))}
        </div>
      </section>

      <footer>
        © 2026 Mana Kallu
      </footer>
    </div>
  );
}

export default App;

