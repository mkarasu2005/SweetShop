import { useEffect, useState } from "react";
import api from "../services/api";
import "../styles/admin.css";

/* ================= TYPES ================= */

type Sweet = {
  id: number;
  name: string;
  price: number;
  quantity: number;
};

type OrderRow = {
  order_id: number;
  user_id: number;
  user_name: string;
  total_amount: number;
  status: string;
  created_at: string;
  sweet_name: string;
  quantity: number;
  price: number;
};

type GroupedOrder = {
  order_id: number;
  user_id: number;
  user_name: string;
  total_amount: number;
  status: string;
  created_at: string;
  items: {
    sweet_name: string;
    quantity: number;
    price: number;
  }[];
};

/* ================= COMPONENT ================= */

export default function AdminDashboard() {
  const [sweets, setSweets] = useState<Sweet[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [form, setForm] = useState({
    name: "",
    price: "",
    quantity: ""
  });

  /* ================= FETCH DATA ================= */

  useEffect(() => {
    api.get("/sweets").then(res => setSweets(res.data));
    api.get("/orders").then(res => setOrders(res.data));
  }, []);

  /* ================= GROUP ORDERS ================= */

  const groupedOrders: Record<number, GroupedOrder> = orders.reduce(
    (acc: any, item: OrderRow) => {
      if (!acc[item.order_id]) {
        acc[item.order_id] = {
          order_id: item.order_id,
          user_id: item.user_id,
          user_name: item.user_name,
          total_amount: item.total_amount,
          status: item.status,
          created_at: item.created_at,
          items: []
        };
      }

      acc[item.order_id].items.push({
        sweet_name: item.sweet_name,
        quantity: item.quantity,
        price: item.price
      });

      return acc;
    },
    {}
  );

  /* ================= ACTIONS ================= */

  const addSweet = async () => {
    if (!form.name || !form.price || !form.quantity) {
      alert("All fields required");
      return;
    }

    await api.post("/sweets", {
      name: form.name,
      price: Number(form.price),
      quantity: Number(form.quantity)
    });

    window.location.reload();
  };

  const deleteSweet = async (id: number) => {
    await api.delete(`/sweets/${id}`);
    window.location.reload();
  };

  /* ================= UI ================= */

  return (
    <div className="admin-page">
      {/* HEADER */}
      <div className="admin-header">
        <h2>Admin Dashboard</h2>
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

      {/* ADD SWEET */}
      <div className="section">
        <h3>Add Sweet</h3>
        <div className="form-row">
          <input
            placeholder="Sweet Name"
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
          />
          <input
            placeholder="Price"
            type="number"
            value={form.price}
            onChange={e => setForm({ ...form, price: e.target.value })}
          />
          <input
            placeholder="Quantity"
            type="number"
            value={form.quantity}
            onChange={e => setForm({ ...form, quantity: e.target.value })}
          />
          <button className="add-btn" onClick={addSweet}>
            Add
          </button>
        </div>
      </div>

      {/* INVENTORY */}
      <div className="section">
        <h3>Inventory</h3>
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Price</th>
              <th>Quantity</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {sweets.map(sweet => (
              <tr key={sweet.id}>
                <td>{sweet.name}</td>
                <td>₹{sweet.price}</td>
                <td>{sweet.quantity}</td>
                <td>
                  <button
                    className="delete-btn"
                    onClick={() => deleteSweet(sweet.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ORDER HISTORY */}
      <div className="section">
        <h3>Placed Orders</h3>

        {Object.values(groupedOrders).length === 0 && (
          <p>No orders placed yet.</p>
        )}

        {Object.values(groupedOrders).map(order => (
          <div key={order.order_id} className="amazon-order">
            
            {/* ORDER HEADER */}
            <div className="order-header">
              <div>
                <strong>Order #{order.order_id}</strong>
                <div className="order-date">
                  {new Date(order.created_at).toLocaleString()}
                </div>
              </div>

              <div className="order-total">
                Total: ₹{order.total_amount}
              </div>
            </div>

            {/* ORDER META */}
            <div className="order-meta">
              <span>
                User: <strong>{order.user_name}</strong>
              </span>
              <span>
                Status: <strong>{order.status}</strong>
              </span>
            </div>

            {/* ORDER ITEMS */}
            <div className="order-items">
              {order.items.map((item, idx) => (
                <div key={idx} className="order-item">
                  <div>{item.sweet_name}</div>
                  <div>
                    ₹{item.price} × {item.quantity}
                  </div>
                  <div className="item-total">
                    ₹{item.price * item.quantity}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
