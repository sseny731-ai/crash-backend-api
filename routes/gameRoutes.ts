import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware";

import {
  getCurrentGame,
  placeBet,
  cashOut,
  getHistory,
  getCurrentBets,
  getLeaderboard,
  getGameStats,
  getMyBets,
} from "../controllers/gameController";

const router = Router();

router.get("/current", getCurrentGame);
router.get("/history", getHistory);
router.get("/bets", getCurrentBets);
router.get("/leaderboard", getLeaderboard);
router.get("/stats", getGameStats);

router.get("/my-bets", authMiddleware, getMyBets);

router.post("/bet", authMiddleware, placeBet);
router.post("/cashout", authMiddleware, cashOut);

export default router;