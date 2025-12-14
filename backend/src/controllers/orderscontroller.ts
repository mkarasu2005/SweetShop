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

/**
 * ============================
 * CANCEL ORDER (USER)
 * ============================
 */
export const cancelOrder = async (req: any, res: any) => {
  const orderId = Number(req.params.id);
  const userId = req.user.id;

  const pool = await poolPromise;
  const transaction = new sql.Transaction(pool);

  try {
    await transaction.begin();

    // 🔹 Check order belongs to user & is PLACED
    const orderCheck = await transaction.request()
      .input("orderId", sql.Int, orderId)
      .input("userId", sql.Int, userId)
      .query(`
        SELECT * FROM orders
        WHERE id = @orderId AND user_id = @userId AND status = 'PLACED'
      `);

    if (orderCheck.recordset.length === 0) {
      await transaction.rollback();
      return res.status(403).json({ message: "Order cannot be cancelled" });
    }

    // 🔹 Fetch order items
    const items = await transaction.request()
      .input("orderId", sql.Int, orderId)
      .query(`
        SELECT sweet_id, quantity
        FROM order_items
        WHERE order_id = @orderId
      `);

    // 🔹 Restore sweet stock
    for (const item of items.recordset) {
      await transaction.request()
        .input("qty", sql.Int, item.quantity)
        .input("sid", sql.Int, item.sweet_id)
        .query(`
          UPDATE sweets
          SET quantity = quantity + @qty
          WHERE id = @sid
        `);
    }

    // 🔹 Delete order items
    await transaction.request()
      .input("orderId", sql.Int, orderId)
      .query(`DELETE FROM order_items WHERE order_id = @orderId`);

    // 🔹 Delete order
    await transaction.request()
      .input("orderId", sql.Int, orderId)
      .query(`DELETE FROM orders WHERE id = @orderId`);

    await transaction.commit();

    res.json({ message: "Order cancelled successfully" });

  } catch (err) {
    await transaction.rollback();
    console.error(err);
    res.status(500).json({ message: "Cancel failed" });
  }
};

export const getMyOrders = async (req: any, res: any) => {
  try {
    const userId = req.user.id;
    const pool = await poolPromise;

    const result = await pool.request()
      .input("uid", sql.Int, userId)
      .query(`
        SELECT 
          id AS order_id,
          total_amount,
          status,
          created_at
        FROM orders
        WHERE user_id = @uid
        ORDER BY created_at DESC
      `);

    res.json(result.recordset);
  } catch (err) {
    console.error("Get my orders error:", err);
    res.status(500).json({ message: "Failed to fetch orders" });
  }
};
