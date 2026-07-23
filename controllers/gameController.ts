import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { gameState } from "../engine/gameEngine";

const prisma = new PrismaClient();

export const getCurrentGame = (req: Request, res: Response) => {
  res.json({
    success: true,
    game: gameState,
  });
};

export const getHistory = async (req: Request, res: Response) => {
  try {
    const games = await prisma.game.findMany({
      orderBy: {
        createdAt: "desc",
      },
      take: 20,
    });

    res.json({
      success: true,
      games,
    });
  } catch (err) {
    console.error("History Error:", err);

    res.status(500).json({
      success: false,
      message: "Failed to load history",
      error: err instanceof Error ? err.message : String(err),
    });
  }
};

export const getCurrentBets = async (req: Request, res: Response) => {
  try {
    const currentGame = await prisma.game.findFirst({
      where: {
        status: "running",
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const bets = await prisma.bet.findMany({
      where: {
        gameId: currentGame?.id,
      },
      include: {
        user: {
          select: {
            username: true,
          },
        },
      },
    });

    res.json({
      success: true,
      bets,
    });
  } catch (err) {
    console.error("GetCurrentBets Error:", err);

    res.status(500).json({
      success: false,
      message: "Failed to load bets",
      error: err instanceof Error ? err.message : String(err),
    });
  }
};

export const getLeaderboard = async (req: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: {
        balance: "desc",
      },
      take: 10,
      select: {
        username: true,
        balance: true,
      },
    });

    res.json({
      success: true,
      leaderboard: users,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      success: false,
      message: "Failed to load leaderboard",
    });
  }
};

export const getGameStats = async (req: Request, res: Response) => {
  try {
    const totalGames = await prisma.game.count();
    const totalBets = await prisma.bet.count();

    res.json({
      success: true,
      stats: {
        totalGames,
        totalBets,
      },
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      success: false,
      message: "Failed to load stats",
    });
  }
};

export const placeBet = async (req: Request, res: Response) => {
  try {
    const { amount } = req.body;

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    if (!amount || Number(amount) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid amount",
      });
    }

    const game = await prisma.game.findFirst({
      where: {
        status: "running",
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (!game) {
      return res.status(400).json({
        success: false,
        message: "No active game",
      });
    }

    const user = await prisma.user.findUnique({
      where: {
        id: req.user.id,
      },
    });

    if (!user || user.balance < Number(amount)) {
      return res.status(400).json({
        success: false,
        message: "Insufficient balance",
      });
    }

    await prisma.user.update({
      where: {
        id: req.user.id,
      },
      data: {
        balance: {
          decrement: Number(amount),
        },
      },
    });

    const bet = await prisma.bet.create({
      data: {
        amount: Number(amount),
        userId: req.user.id,
        gameId: game.id,
      },
    });

    return res.json({
      success: true,
      bet,
    });
  } catch (err) {
    console.error("PLACE BET ERROR:", err);

    return res.status(500).json({
      success: false,
      message: "Failed to place bet",
      error: err instanceof Error ? err.message : String(err),
    });
  }
};

export const cashOut = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const bet = await prisma.bet.findFirst({
      where: {
        userId: req.user.id,
        cashoutAt: null,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (!bet) {
      return res.status(404).json({
        success: false,
        message: "Bet not found",
      });
    }

    const winnings = bet.amount * gameState.multiplier;

    await prisma.bet.update({
      where: {
        id: bet.id,
      },
      data: {
        won: true,
        cashoutAt: gameState.multiplier,
      },
    });

    await prisma.user.update({
      where: {
        id: req.user.id,
      },
      data: {
        balance: {
          increment: winnings,
        },
      },
    });

    return res.json({
      success: true,
      winnings,
    });
  } catch (err) {
    console.error("CASHOUT ERROR:", err);

    return res.status(500).json({
      success: false,
      message: "Cashout failed",
      error: err instanceof Error ? err.message : String(err),
    });
  }
};

export const getMyBets = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const bets = await prisma.bet.findMany({
      where: {
        userId: req.user.id,
      },
      include: {
        game: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.json({
      success: true,
      bets,
    });
  } catch (err) {
    console.error("GET MY BETS ERROR:", err);

    return res.status(500).json({
      success: false,
      message: "Failed to load bets",
      error: err instanceof Error ? err.message : String(err),
    });
  }
};