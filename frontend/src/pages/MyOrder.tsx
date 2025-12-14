import { useEffect, useState } from "react";
import api from "../services/api";
import "../styles/user.css";

type Order = {
  order_id: number;
  total_amount: number;
  status: string;
  created_at: string;
};

export default function MyOrders() {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    api.get("/orders/my").then(res => setOrders(res.data));
  }, []);

  const cancelOrder = async (id: number) => {
    if (!confirm("Are you sure you want to cancel this order?")) return;

    await api.delete(`/orders/${id}`);
    alert("Order cancelled");

    setOrders(prev => prev.filter(o => o.order_id !== id));
  };

  return (
    <div className="user-page">
      <h2>My Orders</h2>

      {orders.length === 0 && <p>No orders yet.</p>}

      {orders.map(order => (
        <div key={order.order_id} className="order-box">
          <h4>Order #{order.order_id}</h4>
          <p>Total: ₹{order.total_amount}</p>
          <p>Status: {order.status}</p>
          <p>Date: {new Date(order.created_at).toLocaleString()}</p>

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
  );
}
