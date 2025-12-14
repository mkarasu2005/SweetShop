import bcrypt from "bcryptjs";
import { poolPromise, sql } from "../config/db";
import { generateToken } from "../utils/jwtutil";

/**
 * REGISTER USER / ADMIN
 */
export const register = async (req: any, res: any) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const pool = await poolPromise;

    // Check if user already exists
    const existingUser = await pool.request()
      .input("email", sql.VarChar, email)
      .query("SELECT id FROM users WHERE email = @email");

    if (existingUser.recordset.length > 0) {
      return res.status(409).json({ message: "User already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Default role = USER
    const userRole = role === "ADMIN" ? "ADMIN" : "USER";

    // Insert user
    await pool.request()
      .input("name", sql.VarChar, name)
      .input("email", sql.VarChar, email)
      .input("password", sql.VarChar, hashedPassword)
      .input("role", sql.VarChar, userRole)
      .query(
        "INSERT INTO users (name, email, password, role) VALUES (@name, @email, @password, @role)"
      );

    return res.status(201).json({ message: "User registered successfully" });

  } catch (error) {
    console.error("Register error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

/**
 * LOGIN USER / ADMIN
 */
export const login = async (req: any, res: any) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const pool = await poolPromise;

    // Fetch user
    const result = await pool.request()
      .input("email", sql.VarChar, email)
      .query("SELECT * FROM users WHERE email = @email");

    if (result.recordset.length === 0) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const user = result.recordset[0];

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Generate JWT
    const token = generateToken({
      id: user.id,
      role: user.role
    });

    return res.json({
      token,
      role: user.role
    });

  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};
