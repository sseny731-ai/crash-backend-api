import { PrismaClient } from "@prisma/client";
import { getIO } from "../socket";

const prisma = new PrismaClient();

let multiplier = 1;
let crashPoint = 0;
let status = "waiting";
let currentGameId = 0;

export const gameState = {
  multiplier,
  crashPoint,
  status,
};

function randomCrashPoint(): number {
  return Number((Math.random() * 8 + 1.2).toFixed(2));
}

export async function startGame() {
  status = "running";
  multiplier = 1;
  crashPoint = randomCrashPoint();

  const game = await prisma.game.create({
    data: {
      status: "running",
      multiplier: 1,
      crashPoint,
    },
  });

  currentGameId = game.id;

  gameState.status = status;
  gameState.multiplier = multiplier;
  gameState.crashPoint = crashPoint;

  console.log("🎮 New Game");
  console.log("Game ID:", currentGameId);
  console.log("Crash At:", crashPoint);

  // بداية الجولة
  getIO().emit("game_started", {
    gameId: currentGameId,
    crashPoint,
  });

  const interval = setInterval(async () => {
    multiplier += 0.01;
    multiplier = Number(multiplier.toFixed(2));

    gameState.multiplier = multiplier;

    // تحديث المضاعف لجميع اللاعبين
    getIO().emit("game_update", {
      multiplier,
      status,
    });

    try {
      await prisma.game.update({
        where: {
          id: currentGameId,
        },
        data: {
          multiplier,
        },
      });
    } catch (err) {
      console.error(err);
    }

    if (multiplier >= crashPoint) {
      clearInterval(interval);

      status = "crashed";
      gameState.status = status;

      try {
        await prisma.game.update({
          where: {
            id: currentGameId,
          },
          data: {
            status: "crashed",
            multiplier,
          },
        });

        await prisma.bet.updateMany({
          where: {
            gameId: currentGameId,
            won: false,
          },
          data: {
            cashoutAt: null,
          },
        });
      } catch (err) {
        console.error(err);
      }

      // إرسال حدث الانفجار
      getIO().emit("game_crash", {
        gameId: currentGameId,
        crashPoint: multiplier,
      });

      console.log("💥 CRASH:", multiplier);

      setTimeout(() => {
        // إعلام العملاء بقرب الجولة الجديدة
        getIO().emit("new_round");

        startGame();
      }, 5000);
    }
  }, 100);
}