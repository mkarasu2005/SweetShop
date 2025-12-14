import { poolPromise, sql } from "../config/db";

/**
 * ============================
 * PLACE ORDER (USER)
 * ============================
 */
export const placeOrder = async (req: any, res: any) => {
  const { items } = req.body;
  const userId = req.user.id;

  if (!items || items.length === 0) {
    return res.status(400).json({ message: "No items to place order" });
  }

  const pool = await poolPromise;
  const transaction = new sql.Transaction(pool);

  try {
    await transaction.begin();

    // 🔹 Calculate total amount
    let totalAmount = 0;
    items.forEach((item: any) => {
      totalAmount += item.price * item.quantity;
    });

    // 🔹 Insert order
    const orderResult = await transaction
      .request()
      .input("user_id", sql.Int, userId)
      .input("total", sql.Decimal(10, 2), totalAmount)
      .query(`
        INSERT INTO orders (user_id, total_amount, status)
        OUTPUT INSERTED.id
        VALUES (@user_id, @total, 'PLACED')
      `);

    const orderId = orderResult.recordset[0].id;

    // 🔹 Insert order items & update stock
    for (const item of items) {
      await transaction
        .request()
        .input("order_id", sql.Int, orderId)
        .input("sweet_id", sql.Int, item.sweetId)
        .input("quantity", sql.Int, item.quantity)
        .input("price", sql.Decimal(10, 2), item.price)
        .query(`
          INSERT INTO order_items (order_id, sweet_id, quantity, price)
          VALUES (@order_id, @sweet_id, @quantity, @price)
        `);

      await transaction
        .request()
        .input("quantity", sql.Int, item.quantity)
        .input("sweet_id", sql.Int, item.sweetId)
        .query(`
          UPDATE sweets
          SET quantity = quantity - @quantity
          WHERE id = @sweet_id
        `);
    }

    await transaction.commit();

    return res.status(201).json({
      message: "Order placed successfully",
      orderId
    });

  } catch (error) {
    await transaction.rollback();
    console.error("Order placement error:", error);
    return res.status(500).json({ message: "Order failed" });
  }
};

/**
 * ============================
 * GET ALL ORDERS (ADMIN)
 * ============================
 */
export const getAllOrders = async (_req: any, res: any) => {
  try {
    const pool = await poolPromise;

    const result = await pool.request().query(`
      SELECT 
        o.id AS order_id,
        o.user_id,
        u.name AS user_name,
        o.total_amount,
        o.status,
        o.created_at,

        s.name AS sweet_name,
        oi.quantity,
        oi.price
      FROM orders o
      JOIN users u ON o.user_id = u.id
      JOIN order_items oi ON o.id = oi.order_id
      JOIN sweets s ON oi.sweet_id = s.id
      ORDER BY o.created_at DESC
    `);

    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch orders" });
  }
};
