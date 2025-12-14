import { useEffect, useState } from "react";
import api from "../services/api";
import SweetCard from "../components/SweetCard";
import "../styles/user.css";

/* ================= TYPES ================= */

type Sweet = {
  id: number;
  name: string;
  price: number;
  quantity: number;
};

type Order = {
  order_id: number;
  total_amount: number;
  status: string;
  created_at: string;
};

/* ================= COMPONENT ================= */

export default function UserDashboard() {
  const [sweets, setSweets] = useState<Sweet[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  const [search, setSearch] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [availability, setAvailability] = useState("ALL");

  /* ================= FETCH DATA ================= */

  useEffect(() => {
    // Fetch sweets
    api.get("/sweets")
      .then(res => setSweets(res.data))
      .catch(err => console.error("Fetch sweets error:", err));

    // Fetch user's orders
    api.get("/orders/my")
      .then(res => setOrders(res.data))
      .catch(err => console.error("Fetch orders error:", err));
  }, []);

  /* ================= FILTER SWEETS ================= */

  const filteredSweets = sweets.filter(s => {
    const matchName = s.name.toLowerCase().includes(search.toLowerCase());
    const matchPrice = !maxPrice || s.price <= Number(maxPrice);
    const matchStock =
      availability === "ALL" ||
      (availability === "IN" && s.quantity > 0) ||
      (availability === "OUT" && s.quantity === 0);

    return matchName && matchPrice && matchStock;
  });

  /* ================= BUY SWEET ================= */

  const buySweet = async (sweet: Sweet, qty: number) => {
    try {
      await api.post("/orders", {
        items: [{ sweetId: sweet.id, quantity: qty, price: sweet.price }]
      });

      alert(`Order placed for ${qty} ${sweet.name}`);

      // Update sweets stock UI
      setSweets(prev =>
        prev.map(s =>
          s.id === sweet.id
            ? { ...s, quantity: s.quantity - qty }
            : s
        )
      );

      // Refresh orders list
      const ordersRes = await api.get("/orders/my");
      setOrders(ordersRes.data);

    } catch (err) {
      alert("Failed to place order");
    }
  };

  /* ================= CANCEL ORDER ================= */

  const cancelOrder = async (orderId: number) => {
    if (!confirm("Are you sure you want to cancel this order?")) return;

    try {
      await api.delete(`/orders/${orderId}`);
      alert("Order cancelled successfully");

      // Remove order from UI
      setOrders(prev => prev.filter(o => o.order_id !== orderId));

      // Refresh sweets stock
      const sweetsRes = await api.get("/sweets");
      setSweets(sweetsRes.data);

    } catch (err) {
      alert("Failed to cancel order");
    }
  };

  /* ================= UI ================= */

  return (
    <div className="user-page">
      {/* HEADER */}
      <div className="user-header">
        <h2>User Dashboard</h2>
        <button
          className="logout-btn"
          onClick={() => {
            localStorage.clear();
            window.location.href = "/";
          }}
        >
          Logout
        </button>
      </div>

      {/* FILTERS */}
      <div className="filters">
        <input
          placeholder="Search sweet"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <input
          type="number"
          placeholder="Max price"
          value={maxPrice}
          onChange={e => setMaxPrice(e.target.value)}
        />

        <select
          value={availability}
          onChange={e => setAvailability(e.target.value)}
        >
          <option value="ALL">All</option>
          <option value="IN">In Stock</option>
          <option value="OUT">Out of Stock</option>
        </select>
      </div>

      {/* SWEETS GRID */}
      <div className="sweets-grid">
        {filteredSweets.length === 0 && <p>No sweets found</p>}

        {filteredSweets.map(sweet => (
          <SweetCard
            key={sweet.id}
            sweet={sweet}
            onBuy={buySweet}
          />
        ))}
      </div>

      {/* MY ORDERS */}
      <div className="section">
        <h3>My Orders</h3>

        {orders.length === 0 && <p>No orders placed yet.</p>}

        {orders.map(order => (
          <div key={order.order_id} className="order-box">
            <h4>Order #{order.order_id}</h4>
            <p>Total: ₹{order.total_amount}</p>
            <p>Status: {order.status}</p>
            <p>
              Date: {new Date(order.created_at).toLocaleString()}
            </p>

            {order.status === "PLACED" && (
              <button
                className="cancel-btn"
                onClick={() => cancelOrder(order.order_id)}
              >
                Cancel Order
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
