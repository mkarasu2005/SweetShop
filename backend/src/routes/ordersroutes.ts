import { Router } from "express";
import {
  placeOrder,
  getAllOrders,
  cancelOrder
} from "../controllers/orderscontroller";
import { authMiddleware } from "../middleware/authmiddleware";
import { adminMiddleware } from "../middleware/adminmiddleware";

const router = Router();

// User places order
router.post("/", authMiddleware, placeOrder);

// User cancels order
router.delete("/:id", authMiddleware, cancelOrder);

// Admin fetches all orders
router.get("/", authMiddleware, adminMiddleware, getAllOrders);

export default router;
