
import React, { useState } from "react";
import "./App.css";

const MERCHANT_UPI_ID = "ramcharan4r@okaxis";
const MERCHANT_NAME = "Mana Kallu";
const WHATSAPP_NUMBER = "917995618237";

const products = [
  {
    id: 1,
    name: "Taati Kallu",
    telugu: "తాటి కల్లు",
    quantity: "1 Liter",
    price: 100,
    category: "Palm Drinks",
    image:
      "https://media.newindianexpress.com/newindianexpress/2024-04/64fe7127-5a01-43b2-88e4-efa84a263bbc/palm_juice105047_1_.jpg?ar=40%3A21&auto=format%2Ccompress&w=1200"
  },
  {
    id: 2,
    name: "Taati Kallu",
    telugu: "తాటి కల్లు",
    quantity: "2 Liters",
    price: 200,
    category: "Palm Drinks",
    image:
      "https://media.assettype.com/thenewsminute%2Fimport%2Fsites%2Fdefault%2Ffiles%2FToddy_%28Wikipedia_-_Vinay_Kudithipudi%29.jpg?w=1200"
  },
  {
    id: 3,
    name: "Eetha Kallu",
    telugu: "ఈత కల్లు",
    quantity: "1 Liter",
    price: 80,
    category: "Palm Drinks",
    image:
      "https://cf-images.assettype.com/downtoearth%2F2025-03-12%2Fenk1tyl7%2FMH3269.jpg?auto=format%2Ccompress&w=640"
  },
  {
    id: 4,
    name: "Eetha Kallu",
    telugu: "ఈత కల్లు",
    quantity: "2 Liters",
    price: 150,
    category: "Palm Drinks",
    image:
      "https://cf-images.assettype.com/TNIE%2Fimport%2F2022%2F1%2F10%2Foriginal%2FAPMAR175_15-04-2020_14_50_50.jpg"
  },
  {
    id: 5,
    name: "Palm Fruit",
    telugu: "తాటి ముంజలు",
    quantity: "10 Pieces",
    price: 70,
    category: "Palm Fruits",
    image:
      "https://assets.hmtvlive.com/h-upload/2021/05/13/316709-taati-munjalu.jpg"
  }
];

function App() {
  const [cart, setCart] = useState({});
  const [step, setStep] = useState(1);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    address: ""
  });

  const [payment, setPayment] = useState("COD");
  const [locationText, setLocationText] = useState("");
  const [deliveryDistance, setDeliveryDistance] = useState("0-5");
  const [orderPlaced, setOrderPlaced] = useState(false);

  const cartItems = products.filter(
    (item) => (cart[item.id] || 0) > 0
  );

  const itemCount = Object.values(cart).reduce(
    (sum, qty) => sum + qty,
    0
  );

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * cart[item.id],
    0
  );

  const deliveryCharge =
    deliveryDistance === "0-5" ? 20 :
    deliveryDistance === "5-10" ? 30 :
    deliveryDistance === "10-15" ? 50 : 0;

  const deliveryToBeConfirmed =
    deliveryDistance === "above15";

  const total = subtotal + deliveryCharge;

  const filteredProducts = products.filter((item) => {
    const matchesCategory =
      category === "All" || item.category === category;

    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.telugu.includes(search);

    return matchesCategory && matchesSearch;
  });

  function changeQty(id, amount) {
    setCart((oldCart) => {
      const nextQty = Math.max(
        0,
        (oldCart[id] || 0) + amount
      );

      return { ...oldCart, [id]: nextQty };
    });
  }

  function updateCustomer(event) {
    setCustomer({
      ...customer,
      [event.target.name]: event.target.value
    });
  }

  function getCurrentLocation() {
    if (!navigator.geolocation) {
      setLocationText(
        "Location is not supported by this browser."
      );
      return;
    }

    setLocationText("Detecting your delivery address...");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        try {
          const url =
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`;

          const response = await fetch(url);

          if (!response.ok) {
            throw new Error("Address lookup failed");
          }

          const data = await response.json();

          if (data.display_name) {
            setCustomer((old) => ({
              ...old,
              address: data.display_name
            }));

            setLocationText(
              "✓ Address detected. Please check it before continuing."
            );
          } else {
            setLocationText(
              "Please enter your address manually."
            );
          }
        } catch {
          setLocationText(
            "GPS detected, but address lookup failed. Please enter your address manually."
          );
        }
      },
      (error) => {
        if (error.code === 1) {
          setLocationText(
            "Please allow location permission in your browser."
          );
        } else {
          setLocationText(
            "Location unavailable. Please try again."
          );
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      }
    );
  }

  function continueToDelivery() {
    if (itemCount === 0) {
      alert("Please add at least one product to your cart.");
      return;
    }

    setStep(2);
    window.scrollTo(0, 0);
  }

  function continueToPayment() {
    if (
      !customer.name.trim() ||
      !customer.phone.trim() ||
      !customer.address.trim()
    ) {
      alert(
        "Please enter your name, phone number and delivery address."
      );
      return;
    }

    if (!/^[0-9]{10}$/.test(customer.phone.trim())) {
      alert("Please enter a valid 10-digit phone number.");
      return;
    }

    setStep(3);
    window.scrollTo(0, 0);
  }

  function placeOrder() {
    if (itemCount === 0) {
      alert("Your cart is empty.");
      setStep(1);
      return;
    }

    const orderLines = cartItems
      .map(
        (item) =>
          `${item.name} (${item.telugu}) - ${item.quantity} x ${cart[item.id]} = Rs.${item.price * cart[item.id]}`
      )
      .join("\n");

    const message = `
🌴 *NEW MANA KALLU ORDER*

👤 Name: ${customer.name}
📱 Customer Phone: ${customer.phone}

📍 Delivery Address:
${customer.address}

🛒 *ORDER DETAILS*
${orderLines}

💰 Product Subtotal: Rs.${subtotal}
🚚 Delivery Charge: ${
      deliveryToBeConfirmed
        ? "To be confirmed (above 15 km)"
        : `Rs.${deliveryCharge}`
    }
💵 ${
      deliveryToBeConfirmed
        ? "Final amount: Product subtotal + delivery charge (to be confirmed)"
        : `Final Amount: Rs.${total}`
    }
💳 Payment: ${
      payment === "COD" ? "Cash on Delivery" : "UPI"
    }

Thank you for ordering from Mana Kallu!
    `.trim();

    const whatsappUrl =
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

    window.open(whatsappUrl, "_blank");

    setOrderPlaced(true);
    setStep(4);
    window.scrollTo(0, 0);
  }

  const upiLink =
    `upi://pay?pa=${encodeURIComponent(MERCHANT_UPI_ID)}` +
    `&pn=${encodeURIComponent(MERCHANT_NAME)}` +
    `&am=${total.toFixed(2)}&cu=INR` +
    `&tn=${encodeURIComponent("Mana Kallu order")}`;

  if (orderPlaced) {
    return (
      <div className="app">
        <header className="topbar">
          <div className="brand">🌴 Mana Kallu</div>
        </header>

        <main className="success-page">
          <div className="success-icon">✓</div>
          <h1>Thank you for ordering!</h1>
          <p>Your WhatsApp order message has been opened.</p>
          <p>Please press Send in WhatsApp to send your order.</p>

          <div className="success-card">
            <h2>Delivery Details</h2>
            <p><strong>Name:</strong> {customer.name}</p>
            <p><strong>Phone:</strong> {customer.phone}</p>
            <p><strong>Address:</strong> {customer.address}</p>

            <h2>Order Summary</h2>

            {cartItems.map((item) => (
              <p key={item.id}>
                {item.name} ({item.quantity}) × {cart[item.id]}
              </p>
            ))}

            <h2>
              {deliveryToBeConfirmed
                ? `Product total: ₹${subtotal} + delivery charge to be confirmed`
                : `Total: ₹${total}`}
            </h2>

            <p>
              <strong>Payment:</strong>{" "}
              {payment === "COD"
                ? "Cash on Delivery"
                : "UPI"}
            </p>
          </div>

          <button
            className="primary-btn"
            onClick={() => window.location.reload()}
          >
            Continue Shopping
          </button>
        </main>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span>🌴</span>
          <div>
            <strong>Mana Kallu</strong>
            <small>FRESH FROM OUR VILLAGE</small>
          </div>
        </div>

        <div className="cart-count">
          🛒 {itemCount} Items
        </div>
      </header>

      {step === 1 && (
        <>
          <section className="hero">
            <div className="hero-content">
              <span className="hero-tag">
                🌿 FRESH • NATURAL • LOCAL
              </span>

              <h1>Nature's Taste, Delivered Fresh!</h1>

              <p>
                Traditional palm drinks and fresh Taati Munjalu
                from our village to your doorstep.
              </p>

              <button
                className="hero-btn"
                onClick={() =>
                  document.getElementById("products").scrollIntoView({
                    behavior: "smooth"
                  })
                }
              >
                Explore Products ↓
              </button>
            </div>
          </section>

          <main className="main-content" id="products">
            <div className="section-heading">
              <span className="eyebrow">
                OUR NATURAL COLLECTION
              </span>

              <h2>Fresh Palm Products</h2>
              <p>Choose your favourite natural products.</p>
            </div>

            <div className="search-box">
              <span>🔍</span>

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search Kallu, Palm Fruit..."
              />
            </div>

            <div className="category-list">
              {["All", "Palm Drinks", "Palm Fruits"].map((item) => (
                <button
                  key={item}
                  className={
                    category === item
                      ? "category active"
                      : "category"
                  }
                  onClick={() => setCategory(item)}
                >
                  {item === "All"
                    ? "🌿 All Products"
                    : item === "Palm Drinks"
                    ? "🥥 Palm Drinks"
                    : "🌴 Palm Fruits"}
                </button>
              ))}
            </div>

            <div className="product-grid">
              {filteredProducts.map((product) => (
                <article
                  className="product-card"
                  key={product.id}
                >
                  <div className="product-image">
                    <img
                      src={product.image}
                      alt={product.name}
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src =
                          "https://placehold.co/600x400/e8f2df/315b24?text=Mana+Kallu";
                      }}
                    />

                    <span className="natural-tag">
                      🌿 Natural
                    </span>
                  </div>

                  <div className="product-info">
                    <h3>{product.name}</h3>
                    <p className="telugu">{product.telugu}</p>
                    <p className="quantity">{product.quantity}</p>

                    <div className="product-bottom">
                      <strong>₹{product.price}</strong>

                      {(cart[product.id] || 0) === 0 ? (
                        <button
                          className="add-btn"
                          onClick={() => changeQty(product.id, 1)}
                        >
                          ADD +
                        </button>
                      ) : (
                        <div className="quantity-control">
                          <button
                            onClick={() => changeQty(product.id, -1)}
                          >
                            −
                          </button>

                          <span>{cart[product.id]}</span>

                          <button
                            onClick={() => changeQty(product.id, 1)}
                          >
                            +
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <p className="empty-message">
                No products found. Try another search.
              </p>
            )}

            <div className="cart-summary">
              <div>
                <h3>🛒 Your Cart</h3>
                <p>{itemCount} item(s) selected</p>
              </div>

              <div className="summary-total">
                ₹{subtotal}
              </div>

              <button
                className="primary-btn"
                onClick={continueToDelivery}
              >
                Continue to Delivery →
              </button>
            </div>
          </main>
        </>
      )}

      <nav className="steps">
        {["1. Items", "2. Delivery", "3. Payment", "4. Complete"].map(
          (label, index) => (
            <div
              key={label}
              className={
                step === index + 1 ? "step active" : "step"
              }
            >
              {label}
            </div>
          )
        )}
      </nav>

      <main className="main-content">
        {step === 2 && (
          <section className="checkout-panel">
            <span className="eyebrow">STEP 2</span>
            <h2>📍 Delivery Details</h2>

            <p>
              Where should we deliver your fresh palm products?
            </p>

            <label>Your Name</label>
            <input
              name="name"
              value={customer.name}
              onChange={updateCustomer}
              placeholder="Enter your full name"
            />

            <label>Mobile Number</label>
            <input
              name="phone"
              value={customer.phone}
              onChange={updateCustomer}
              placeholder="10-digit mobile number"
              inputMode="numeric"
              maxLength="10"
            />

            <label>Delivery Address</label>
            <textarea
              name="address"
              value={customer.address}
              onChange={updateCustomer}
              placeholder="House number, street, village / town, landmark"
              rows="4"
            />

            <label>Delivery Distance</label>

            <select
              value={deliveryDistance}
              onChange={(event) =>
                setDeliveryDistance(event.target.value)
              }
            >
              <option value="">Select distance</option>
              <option value="0-5">0–5 km — ₹20</option>
              <option value="5-10">5–10 km — ₹30</option>
              <option value="10-15">10–15 km — ₹50</option>
              <option value="above15">
                Above 15 km — To be confirmed
              </option>
            </select>

            <p className="note">
              Select your approximate distance. For distances above
              15 km, we will confirm the delivery charge on WhatsApp.
            </p>

            <button
              className="location-btn"
              onClick={getCurrentLocation}
            >
              📍 Use My Current Location
            </button>

            {locationText && (
              <p className="location-text">{locationText}</p>
            )}

            <div className="button-row">
              <button
                className="secondary-btn"
                onClick={() => setStep(1)}
              >
                ← Back
              </button>

              <button
                className="primary-btn"
                onClick={continueToPayment}
              >
                Continue to Payment →
              </button>
            </div>
          </section>
        )}

        {step === 3 && (
          <section className="checkout-panel">
            <span className="eyebrow">STEP 3</span>
            <h2>💳 Choose Payment Method</h2>

            <div className="payment-option">
              <label>
                <input
                  type="radio"
                  name="payment"
                  checked={payment === "COD"}
                  onChange={() => setPayment("COD")}
                />

                <span>
                  <strong>Cash on Delivery</strong>
                  <small>Pay when your order arrives.</small>
                </span>
              </label>
            </div>

            <div className="payment-option">
              <label>
                <input
                  type="radio"
                  name="payment"
                  checked={payment === "UPI"}
                  onChange={() => setPayment("UPI")}
                />

                <span>
                  <strong>UPI Payment</strong>
                  <small>Google Pay, PhonePe or Paytm.</small>
                </span>
              </label>
            </div>

            {payment === "UPI" && (
              <div className="upi-box">
                {deliveryToBeConfirmed ? (
                  <p className="note">
                    Please place your order through WhatsApp first.
                    The delivery charge and final amount must be
                    confirmed before UPI payment.
                  </p>
                ) : (
                  <>
                    <p>
                      <strong>UPI ID:</strong> {MERCHANT_UPI_ID}
                    </p>

                    <p>
                      Amount: <strong>₹{total}</strong>
                    </p>

                    <a
                      className="primary-btn upi-link"
                      href={upiLink}
                    >
                      Pay with UPI App
                    </a>

                    <p className="note">
                      Payment is not automatically verified.
                      Return here after paying and confirm your order.
                    </p>
                  </>
                )}
              </div>
            )}

            <div className="button-row">
              <button
                className="secondary-btn"
                onClick={() => setStep(2)}
              >
                ← Back
              </button>

              <button
                className="primary-btn"
                onClick={placeOrder}
              >
                {payment === "COD"
                  ? "Place Order"
                  : "Confirm Order"}
              </button>
            </div>
          </section>
        )}

        {step === 4 && (
          <section className="checkout-panel">
            <h2>Order Complete</h2>
            <p>
              Your order details are ready to send through WhatsApp.
            </p>
          </section>
        )}

        {step > 1 && (
          <aside className="order-summary">
            <h3>🛒 Order Summary</h3>

            {cartItems.map((item) => (
              <div className="summary-line" key={item.id}>
                <span>
                  {item.name} × {cart[item.id]}
                </span>

                <strong>
                  ₹{item.price * cart[item.id]}
                </strong>
              </div>
            ))}

            <div className="summary-line">
              <span>Items subtotal</span>
              <strong>₹{subtotal}</strong>
            </div>

            <div className="summary-line">
              <span>Delivery charge</span>

              <strong>
                {deliveryToBeConfirmed
                  ? "To be confirmed"
                  : `₹${deliveryCharge}`}
              </strong>
            </div>

            <div className="summary-grand">
              <span>
                {deliveryToBeConfirmed
                  ? "Product subtotal"
                  : "Final total"}
              </span>

              <strong>
                ₹{deliveryToBeConfirmed ? subtotal : total}
              </strong>
            </div>

            <p className="note">
              {deliveryToBeConfirmed
                ? "Final delivery charge and payable amount will be confirmed on WhatsApp."
                : "Delivery charge has been added to your total."}
            </p>
          </aside>
        )}
      </main>

      <footer>
        <h3>🌴 Mana Kallu</h3>
        <p>Fresh • Natural • Local</p>
        <p>WhatsApp Orders: +91 7995618237</p>
      </footer>
    </div>
  );
}

export default App;
