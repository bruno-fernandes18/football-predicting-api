/**
 * @file leaderboard.resolver.ts
 * @description GraphQL resolver for leaderboard queries.
 */

import { Resolver, Query, Args, Int } from "@nestjs/graphql";
import { UseGuards }                  from "@nestjs/common";
import { JwtAuthGuard }               from "../../common/guards/jwt-auth.guard";
import { LeaderboardService }         from "../../modules/leaderboard/leaderboard.service";

@Resolver("LeaderboardEntry")
export class LeaderboardResolver {
  constructor(private readonly leaderboardService: LeaderboardService) {}

  @Query("leaderboard")
  @UseGuards(JwtAuthGuard)
  async leaderboard(
    @Args("limit", { type: () => Int, defaultValue: 50 }) limit: number
  ) {
    return this.leaderboardService.getGlobalRankings(limit);
  }
}