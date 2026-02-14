/**
 * @file matches.service.ts
 * @description Match domain service. Syncs external match data, caches results,
 * and resolves finished matches to determine prediction outcomes.
 * Implements Caching Strategy with Redis for reduced API calls and latency.
 */

import { Injectable, NotFoundException, Logger } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { MatchesRepository } from "./matches.repository";
import { FootballApiService } from "../../external/football-api/football-api.service";
import { RedisService } from "../../config/redis.config";

interface FindAllFilters {
  leagueId?: string;
  status?: string;
  date?: string;
  page: number;
  limit: number;
}

@Injectable()
export class MatchesService {
  private readonly logger = new Logger(MatchesService.name);
  private readonly CACHE_PREFIX = "matches";
  private readonly CACHE_TTL = 300; // 5 minutes

  constructor(
    private readonly matchesRepo: MatchesRepository,
    private readonly footballApi: FootballApiService,
    private readonly redis: RedisService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  /**
   * Find all matches with pagination and optional filters.
   * Implements cache-aside pattern: check Redis first, then DB.
   */
  async findAll(filters: FindAllFilters) {
    const cacheKey = `${this.CACHE_PREFIX}:list:${JSON.stringify(filters)}`;

    // Cache hit check
    const cached = await this.redis.get<{ matches: any[]; total: number }>(cacheKey);
    if (cached) {
      this.logger.debug(`Cache HIT for ${cacheKey}`);
      return cached;
    }

    this.logger.debug(`Cache MISS for ${cacheKey}`);
    const result = await this.matchesRepo.findAll(filters);

    // Store in cache
    await this.redis.set(cacheKey, result, this.CACHE_TTL);

    return result;
  }

  /**
   * Find match by internal UUID.
   */
  async findById(id: string) {
    const cacheKey = `${this.CACHE_PREFIX}:${id}`;
    const cached   = await this.redis.get(cacheKey);
    if (cached) return cached;

    const match = await this.matchesRepo.findById(id);
    if (!match) {
      throw new NotFoundException(`Match with ID ${id} not found`);
    }

    await this.redis.set(cacheKey, match, this.CACHE_TTL);
    return match;
  }

  /**
   * Sync matches from external Football API.
   * Fetches upcoming and recently finished fixtures for all registered leagues.
   */
  async syncFromExternalApi(): Promise<number> {
    const leagues   = await this.matchesRepo.getAllLeagues();
    let totalSynced = 0;

    for (const league of leagues) {
      try {
        const fixtures = await this.footballApi.getFixtures(
          league.externalId,
          league.season
        );

        for (const fixture of fixtures) {
          const upserted = await this.matchesRepo.upsertMatch(fixture, league.id);

          // If match just finished, emit event for prediction resolution
          if (fixture.status === "FINISHED" && upserted.previousStatus !== "FINISHED") {
            this.eventEmitter.emit("match.finished", {
              matchId: upserted.match.id,
              result: upserted.match.result,
            });
            this.logger.log(
              `Match finished event emitted: ${upserted.match.id}`
            );
          }
        }

        totalSynced += fixtures.length;
      } catch (error) {
        this.logger.error(`Sync failed for league ${league.name}:`, error);
      }
    }

    // Invalidate list caches after sync
    await this.redis.del(`${this.CACHE_PREFIX}:list:*`);

    this.logger.log(`Synced ${totalSynced} matches total`);
    return totalSynced;
  }
}