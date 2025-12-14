import { useEffect, useState } from "react";
import api from "../services/api";
import SweetCard from "../components/SweetCard";
import "../styles/user.css";

type Sweet = {
  id: number;
  name: string;
  price: number;
  quantity: number;
};

export default function UserDashboard() {
  const [sweets, setSweets] = useState<Sweet[]>([]);
  const [search, setSearch] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [availability, setAvailability] = useState("ALL");

  // 🔹 Fetch sweets from DB
  useEffect(() => {
    api.get("/sweets")
      .then(res => setSweets(res.data))
      .catch(err => console.error("Fetch sweets error:", err));
  }, []);

  // 🔹 Apply filters
  const filteredSweets = sweets.filter(s => {
    const matchName = s.name.toLowerCase().includes(search.toLowerCase());
    const matchPrice = !maxPrice || s.price <= Number(maxPrice);
    const matchStock =
      availability === "ALL" ||
      (availability === "IN" && s.quantity > 0) ||
      (availability === "OUT" && s.quantity === 0);

    return matchName && matchPrice && matchStock;
  });

  // 🔹 Buy sweet with quantity
  const buySweet = async (sweet: Sweet, qty: number) => {
    try {
      await api.post("/orders", {
        items: [{ sweetId: sweet.id, quantity: qty, price: sweet.price }]
      });

      alert(`Order placed for ${qty} ${sweet.name}`);

      // Update UI without reload
      setSweets(prev =>
        prev.map(s =>
          s.id === sweet.id
            ? { ...s, quantity: s.quantity - qty }
            : s
        )
      );
    } catch (error) {
      alert("Failed to place order");
    }
  };

  return (
    <div className="user-page">
      {/* 🔹 Header */}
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

      {/* 🔹 Filters */}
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

      {/* 🔹 Sweet Cards Grid */}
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
    </div>
  );
}
