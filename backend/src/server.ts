import path from "path";
import dotenv from "dotenv";

// FORCE load .env from backend root
dotenv.config({
  path: path.resolve(__dirname, "../.env")
});

import app from "./app";

app.listen(5000, () => {
  console.log("Backend running on port 5000");
});
