import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const getUsers = async (req: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        email: true,
        balance: true,
        role: true,
        createdAt: true,
      },
      orderBy: {
        id: "desc",
      },
    });

    return res.json({
      success: true,
      users,
    });
  } catch (err) {
    console.error("GET USERS ERROR:", err);

    return res.status(500).json({
      success: false,
      message: "Failed to load users",
    });
  }
};

export const updateUserBalance = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const balance = Number(req.body?.balance);

    if (isNaN(id) || isNaN(balance)) {
      return res.status(400).json({
        success: false,
        message: "Invalid data",
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: {
        id,
      },
    });

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const user = await prisma.user.update({
      where: {
        id,
      },
      data: {
        balance,
      },
      select: {
        id: true,
        username: true,
        email: true,
        balance: true,
        role: true,
      },
    });

    return res.json({
      success: true,
      user,
    });
  } catch (err) {
    console.error("UPDATE BALANCE ERROR:", err);

    return res.status(500).json({
      success: false,
      message: "Failed to update balance",
    });
  }
};

export const getTransactions = async (req: Request, res: Response) => {
  try {
    const transactions = await prisma.transaction.findMany({
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.json({
      success: true,
      transactions,
    });
  } catch (err) {
    console.error("GET TRANSACTIONS ERROR:", err);

    return res.status(500).json({
      success: false,
      message: "Failed to load transactions",
    });
  }
};

export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    const users = await prisma.user.count();
    const games = await prisma.game.count();
    const bets = await prisma.bet.count();

    const totalBetAmount = await prisma.bet.aggregate({
      _sum: {
        amount: true,
      },
    });

    const deposits = await prisma.transaction.count({
      where: {
        type: "deposit",
      },
    });

    const withdraws = await prisma.transaction.count({
      where: {
        type: "withdraw",
      },
    });

    return res.json({
      success: true,
      stats: {
        users,
        games,
        bets,
        totalBetAmount: totalBetAmount._sum.amount || 0,
        deposits,
        withdraws,
      },
    });
  } catch (err) {
    console.error("GET DASHBOARD ERROR:", err);

    return res.status(500).json({
      success: false,
      message: "Failed to load dashboard",
    });
  }
};