import { Router } from "express";
import {
  getUsers,
  updateUserBalance,
  getTransactions,
  getDashboardStats,
} from "../controllers/adminController";
import { authMiddleware } from "../middleware/authMiddleware";
import { adminMiddleware } from "../middleware/adminMiddleware";

const router = Router();

router.get(
  "/users",
  authMiddleware,
  adminMiddleware,
  getUsers
);

router.put(
  "/users/:id/balance",
  authMiddleware,
  adminMiddleware,
  updateUserBalance
);

router.get(
  "/transactions",
  authMiddleware,
  adminMiddleware,
  getTransactions
);

router.get(
  "/dashboard",
  authMiddleware,
  adminMiddleware,
  getDashboardStats
);

export default router;