import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const deposit = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const amount = Number(req.body?.amount);

    if (isNaN(amount) || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid amount",
      });
    }

    const transaction = await prisma.transaction.create({
      data: {
        userId: req.user.id,
        type: "deposit",
        amount,
        status: "pending",
      },
    });

    return res.json({
      success: true,
      message: "Deposit request created",
      transaction,
    });
  } catch (err) {
    console.error("DEPOSIT ERROR:", err);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

export const withdraw = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const amount = Number(req.body?.amount);

    if (isNaN(amount) || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid amount",
      });
    }

    const user = await prisma.user.findUnique({
      where: {
        id: req.user.id,
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.balance < amount) {
      return res.status(400).json({
        success: false,
        message: "Insufficient balance",
      });
    }

    const transaction = await prisma.transaction.create({
      data: {
        userId: req.user.id,
        type: "withdraw",
        amount,
        status: "pending",
      },
    });

    return res.json({
      success: true,
      message: "Withdraw request created",
      transaction,
    });
  } catch (err) {
    console.error("WITHDRAW ERROR:", err);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

export const getMyTransactions = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const transactions = await prisma.transaction.findMany({
      where: {
        userId: req.user.id,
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
      message: "Server Error",
    });
  }
};