/**
 * @file predictions.service.ts
 * @description Prediction domain service. Handles creation, validation, and
 * resolution of predictions. Listens to match.finished events (Event-Driven).
 *
 * Business Rules:
 * - Users can only predict SCHEDULED matches
 * - One prediction per user per match
 * - Predictions are resolved automatically when match finishes
 */

import { Injectable, BadRequestException, ConflictException, Logger, } from "@nestjs/common";
import { OnEvent }                                                     from "@nestjs/event-emitter";
import { PredictionsRepository }                                       from "./predictions.repository";
import { MatchesService }                                              from "../matches/matches.service";
import { RedisService }                                                from "../../config/redis.config";
import { CreatePredictionDto }                                         from "./dto/create-prediction.dto";

@Injectable()
export class PredictionsService {
  private readonly logger = new Logger(PredictionsService.name);

  constructor(
    private readonly predictionsRepo: PredictionsRepository,
    private readonly matchesService : MatchesService,
    private readonly redis          : RedisService
  ) {}

  /**
   * Create a new prediction. Validates match status and uniqueness.
   */
  async create(userId: string, dto: CreatePredictionDto) {
    // Validate match exists and is SCHEDULED
    const match = await this.matchesService.findById(dto.matchId);

    if ((match as any).status !== "SCHEDULED") {
      throw new BadRequestException(
        "Predictions can only be made for scheduled matches"
      );
    }

    // Check uniqueness: one prediction per user per match
    const existing = await this.predictionsRepo.findByUserAndMatch(
      userId,
      dto.matchId
    );
    if (existing) {
      throw new ConflictException(
        "You already made a prediction for this match"
      );
    }

    const prediction = await this.predictionsRepo.create({
      userId,
      matchId: dto.matchId,
      predictedResult: dto.predictedResult,
    });

    // Update leaderboard cache
    await this.redis.del("leaderboard:global");

    this.logger.log(
      `Prediction created: user=${userId}, match=${dto.matchId}, predicted=${dto.predictedResult}`
    );

    return prediction;
  }

  /**
   * Get predictions for a specific user with optional filters.
   */
  async findByUser(
    userId: string,
    filters: { isCorrect?: boolean; page: number; limit: number }
  ) {
    return this.predictionsRepo.findByUser(userId, filters);
  }

  /**
   * Get aggregated stats for a user.
   */
  async getUserStats(userId: string) {
    return this.predictionsRepo.getUserStats(userId);
  }

  /**
   * Get all predictions for a match.
   */
  async findByMatch(matchId: string) {
    return this.predictionsRepo.findByMatch(matchId);
  }

  /**
   * Event handler: resolve all predictions when a match finishes.
   * This is the core Event-Driven Architecture pattern.
   */
  @OnEvent("match.finished")
  async handleMatchFinished(payload: { matchId: string; result: string }) {
    this.logger.log(
      `Resolving predictions for match ${payload.matchId} with result: ${payload.result}`
    );

    const predictions = await this.predictionsRepo.findByMatch(payload.matchId);

    let resolvedCount = 0;
    for (const prediction of predictions) {
      if (prediction.isCorrect !== null) continue; // Already resolved

      const isCorrect = prediction.predictedResult === payload.result;

      await this.predictionsRepo.resolve(prediction.id, isCorrect);
      await this.predictionsRepo.updateUserStats(
        prediction.userId,
        isCorrect
      );

      // Update leaderboard sorted set in Redis
      const stats = await this.predictionsRepo.getUserStats(prediction.userId);
      if (stats) {
        await this.redis.zadd(
          "leaderboard:global",
          stats.correctCount,
          prediction.userId
        );
      }

      resolvedCount++;
    }

    // Invalidate caches
    await this.redis.del("leaderboard:global");

    this.logger.log(
      `Resolved ${resolvedCount} predictions for match ${payload.matchId}`
    );
  }
}