import { Router } from "express";
import { getSweets, addSweet } from "../controllers/sweetscontroller";
import { authMiddleware } from "../middleware/authmiddleware";
import { adminMiddleware } from "../middleware/adminmiddleware";

const router = Router();
router.get("/", getSweets);
router.post("/", authMiddleware, adminMiddleware, addSweet);
export default router;
