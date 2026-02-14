/**
 * @file redis.config.ts
 * @description Redis client factory. Provides a singleton IORedis instance
 * used for caching match data and leaderboard rankings.
 */

import { Injectable, OnModuleDestroy, Logger } from "@nestjs/common";
import { ConfigService }                       from "@nestjs/config";
import Redis                                   from "ioredis";

@Injectable()
export class RedisService implements OnModuleDestroy {
  public readonly client: Redis;
  private readonly logger = new Logger(RedisService.name);

  constructor(private readonly config: ConfigService) {
    this.client = new Redis({
      host                : this.config.get<string>("REDIS_HOST", "localhost"),
      port                : this.config.get<number>("REDIS_PORT", 6379),
      maxRetriesPerRequest: 3,
      retryStrategy       : (times: number) => Math.min(times * 200, 5000),
    });

    this.client.on("connect", () => this.logger.log("Redis connected"));
    this.client.on("error", (err) => this.logger.error("Redis error", err));
  }

  /**
   * GET with automatic JSON parse
   */
  async get<T>(key: string): Promise<T | null> {
    const raw = await this.client.get(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  }

  /**
   * SET with TTL (seconds)
   */
  async set(key: string, value: unknown, ttl?: number): Promise<void> {
    const serialized = JSON.stringify(value);
    if (ttl) {await this.client.set(key, serialized, "EX", ttl);}
	else     {await this.client.set(key, serialized);}
  }

  /**
   * DELETE key
   */
  async del(key: string): Promise<void> {
    await this.client.del(key);
  }

  /**
   * Sorted set operations for leaderboard
   */
  async zadd(key: string, score: number, member: string): Promise<void> {
    await this.client.zadd(key, score, member);
  }

  async zrevrange(
    key  : string,
    start: number,
    stop : number
  ): Promise<string[]> {
    return this.client.zrevrange(key, start, stop, "WITHSCORES");
  }

  async onModuleDestroy() {
    await this.client.quit();
    this.logger.log("Redis connection closed");
  }
}