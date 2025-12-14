import { useState } from "react";

export type Sweet = {
  id: number;
  name: string;
  price: number;
  quantity: number;
};

type Props = {
  sweet: Sweet;
  onBuy: (sweet: Sweet, qty: number) => void;
};

export default function SweetCard({ sweet, onBuy }: Props) {
  const [qty, setQty] = useState<number>(1);

  const increase = () => {
    if (qty < sweet.quantity) {
      setQty(qty + 1);
    }
  };

  const decrease = () => {
    if (qty > 1) {
      setQty(qty - 1);
    }
  };

  return (
    <div className="sweet-card">
      <h3>{sweet.name}</h3>

      <div className="price">₹{sweet.price}</div>

      <div className="stock">
        Available: {sweet.quantity}
      </div>

      {sweet.quantity > 0 && (
        <div className="qty-row">
          <button
            type="button"
            className="qty-btn"
            onClick={decrease}
          >
            −
          </button>

          <span className="qty-value">{qty}</span>

          <button
            type="button"
            className="qty-btn"
            onClick={increase}
          >
            +
          </button>
        </div>
      )}

      <button
        className="buy-btn"
        disabled={sweet.quantity === 0}
        onClick={() => onBuy(sweet, qty)}
      >
        {sweet.quantity === 0 ? "Out of Stock" : "Buy"}
      </button>
    </div>
  );
}
