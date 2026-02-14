/**
 * @file leaderboard.service.ts
 * @description Leaderboard service. Uses Redis sorted sets for real-time
 * rankings, with fallback to PostgreSQL aggregate queries.
 */

import { Injectable, Logger } from "@nestjs/common";
import { PrismaClient }       from "@prisma/client";
import { RedisService }       from "../../config/redis.config";

@Injectable()
export class LeaderboardService {
  private readonly logger          = new Logger(LeaderboardService.name);
  private readonly prisma          = new PrismaClient();
  private readonly LEADERBOARD_KEY = "leaderboard:global";
  private readonly CACHE_TTL       = 120; // 2 minutes

  constructor(private readonly redis: RedisService) {}

  /**
   * Get top N users by correct prediction count.
   * Strategy: try Redis sorted set first, fallback to DB.
   */
  async getGlobalRankings(limit: number) {
    // Try Redis sorted set
    try {
      const cachedRankings = await this.redis.zrevrange(
        this.LEADERBOARD_KEY,
        0,
        limit - 1
      );

      if (cachedRankings && cachedRankings.length > 0) {
        this.logger.debug("Leaderboard served from Redis");
        return this.parseRedisRankings(cachedRankings);
      }
    } catch (error) {
      this.logger.warn("Redis leaderboard unavailable, falling back to DB");
    }

    // Fallback: query PostgreSQL with optimized aggregate
    const stats = await this.prisma.userStats.findMany({
      where: { totalPredictions: { gt: 0 } },
      orderBy: [
        { correctCount: "desc" },
        { bestStreak  : "desc" },
      ],
      take: limit,
      include: {
        user: {
          select: { id: true, username: true },
        },
      },
    });

    const rankings = stats.map((s, index) => ({
      rank            : index + 1,
      userId          : s.user.id,
      username        : s.user.username,
      correctCount    : s.correctCount,
      totalPredictions: s.totalPredictions,
      accuracy        : s.totalPredictions > 0 ? Math.round((s.correctCount / s.totalPredictions) * 10000) / 100 : 0,
      streak          : s.streak,
      bestStreak      : s.bestStreak,
    }));

    // Populate Redis sorted set for future requests
    for (const r of rankings) {
      await this.redis.zadd(this.LEADERBOARD_KEY, r.correctCount, r.userId);
    }

    return rankings;
  }

  private parseRedisRankings(raw: string[]) {
    const rankings: { rank: number; userId: string; score: number }[] = [];
    // Redis ZREVRANGE WITHSCORES returns [member, score, member, score, ...]
    for (let i = 0; i < raw.length; i += 2) {
      rankings.push({
        rank  : Math.floor(i / 2) + 1,
        userId: raw[i],
        score : parseInt(raw[i + 1], 10),
      });
    }
    return rankings;
  }
}