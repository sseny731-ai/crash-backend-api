import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import http from "http";

import authRoutes from "./routes/authRoutes";
import gameRoutes from "./routes/gameRoutes";
import router from "./routes/adminRoutes";
import { startGame } from "./engine/gameEngine";
import { initSocket } from "./socket";
import walletRoutes from "./routes/walletRoutes";

dotenv.config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/game", gameRoutes);
app.use("/api/admin", router);
app.use("/api/wallet", walletRoutes);

// Home
app.get("/", (req, res) => {
  res.json({
    message: "Crash Backend Running",
  });
});

const server = http.createServer(app);

initSocket(server);

const PORT = process.env.PORT || 3000;

server.listen(PORT, async () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);

  await startGame();
});