import { Router } from "express";
import {
  deposit,
  withdraw,
  getMyTransactions,
} from "../controllers/walletController";
import { authMiddleware } from "../middleware/authMiddleware";

const router = Router();

router.post("/deposit", authMiddleware, deposit);

router.post("/withdraw", authMiddleware, withdraw);

router.get("/transactions", authMiddleware, getMyTransactions);

export default router;