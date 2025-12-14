import { poolPromise, sql } from "../config/db";

export const getSweets = async (_: any, res: any) => {
  const pool = await poolPromise;
  const result = await pool.request().query("SELECT * FROM sweets");
  res.json(result.recordset);
};

export const addSweet = async (req: any, res: any) => {
  const { name, price, quantity } = req.body;
  const pool = await poolPromise;

  await pool.request()
    .input("name", sql.VarChar, name)
    .input("price", sql.Decimal, price)
    .input("quantity", sql.Int, quantity)
    .query("INSERT INTO sweets(name,price,quantity) VALUES(@name,@price,@quantity)");

  res.json({ message: "Sweet added" });
};
