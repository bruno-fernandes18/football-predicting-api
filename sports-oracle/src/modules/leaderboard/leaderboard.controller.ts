/**
 * @file leaderboard.controller.ts
 * @description Global leaderboard ranking by prediction accuracy.
 * Redis sorted sets provide O(log N) ranking queries.
 */

import { Controller, Get, Query, UseGuards }                            from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery, } from "@nestjs/swagger";
import { JwtAuthGuard }                                                 from "../../common/guards/jwt-auth.guard";
import { LeaderboardService }                                           from "./leaderboard.service";

@ApiTags("Leaderboard")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("leaderboard")

export class LeaderboardController {
  constructor(private readonly leaderboardService: LeaderboardService) {}

  @Get()
  @ApiOperation({ summary: "Get global leaderboard" })
  @ApiQuery({ name: "limit", required: false, type: Number, description: "Top N users" })
  @ApiResponse({ status: 200, description: "Leaderboard rankings" })
  async getLeaderboard(@Query("limit") limit = 50) {
    const rankings = await this.leaderboardService.getGlobalRankings(limit);
    return {
      success : true,
      data    : rankings,
      metadata: { timestamp: new Date().toISOString() },
    };
  }
}