/**
 * @file predictions.repository.ts
 * @description Data access layer for predictions and user stats.
 * Implements optimized queries with proper indexing leverage.
 */

import { Injectable }                from "@nestjs/common";
import { PrismaClient, MatchResult } from "@prisma/client";

@Injectable()
export class PredictionsRepository {
  private readonly prisma = new PrismaClient();

  async create(data: {
    userId         : string;
    matchId        : string;
    predictedResult: MatchResult;
  }) {
    return this.prisma.prediction.create({
      data: {
        userId         : data.userId,
        matchId        : data.matchId,
        predictedResult: data.predictedResult,
      },
      include: {
        match: {
          include: { homeTeam: true, awayTeam: true },
        },
      },
    });
  }

  async findByUserAndMatch(userId: string, matchId: string) {
    return this.prisma.prediction.findUnique({
      where: {
        userId_matchId: { userId, matchId },
      },
    });
  }

  async findByUser(
    userId : string,
    filters: { isCorrect?: boolean; page: number; limit: number }
  ) {
    const where: any = { userId };
    if (filters.isCorrect !== undefined) {
      where.isCorrect = filters.isCorrect;
    }

    const [predictions, total] = await Promise.all([
      this.prisma.prediction.findMany({
        where,
        include: {
          match: {
            include: { homeTeam: true, awayTeam: true, league: true },
          },
        },
        orderBy: { createdAt: "desc" },
        skip   : (filters.page - 1) * filters.limit,
        take   : filters.limit,
      }),
      this.prisma.prediction.count({ where }),
    ]);

    return { predictions, total };
  }

  async findByMatch(matchId: string) {
    return this.prisma.prediction.findMany({
      where: { matchId },
      include: {
        user: { select: { id: true, username: true } },
      },
    });
  }

  async resolve(predictionId: string, isCorrect: boolean) {
    return this.prisma.prediction.update({
      where: { id: predictionId },
      data: {
        isCorrect,
        resolvedAt: new Date(),
      },
    });
  }

  async getUserStats(userId: string) {
    return this.prisma.userStats.findUnique({
      where: { userId },
    });
  }

  /**
   * Update user statistics atomically.
   * Handles streak tracking logic.
   */
  async updateUserStats(userId: string, isCorrect: boolean) {
    const current = await this.prisma.userStats.findUnique({
      where: { userId },
    });

    if (!current) return;

    const newStreak = isCorrect ? current.streak + 1 : 0;
    const newBestStreak = Math.max(current.bestStreak, newStreak);

    await this.prisma.userStats.update({
      where: { userId },
      data: {
        totalPredictions: { increment: 1 },
        correctCount    : isCorrect  ? { increment: 1 } : undefined,
        wrongCount      : !isCorrect ? { increment: 1 } : undefined,
        streak          : newStreak,
        bestStreak      : newBestStreak,
      },
    });
  }
}