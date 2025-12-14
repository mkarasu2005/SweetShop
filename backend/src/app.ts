import express from "express";
import cors from "cors";
import authRoutes from "./routes/authroutes";
import sweetsRoutes from "./routes/sweetsroutes";
import ordersRoutes from "./routes/ordersroutes";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/sweets", sweetsRoutes);
app.use("/api/orders", ordersRoutes);

export default app;
