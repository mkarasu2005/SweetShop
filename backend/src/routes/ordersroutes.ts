import { Router } from "express";
import { placeOrder, getAllOrders } from "../controllers/orderscontroller";
import { authMiddleware } from "../middleware/authmiddleware";
import { adminMiddleware } from "../middleware/adminmiddleware";

const router = Router();

/**
 * ============================
 * USER ROUTE
 * ============================
 * Place an order (USER)
 */
router.post("/", authMiddleware, placeOrder);

/**
 * ============================
 * ADMIN ROUTE
 * ============================
 * Get all orders (ADMIN)
 */
router.get("/", authMiddleware, adminMiddleware, getAllOrders);

export default router;
