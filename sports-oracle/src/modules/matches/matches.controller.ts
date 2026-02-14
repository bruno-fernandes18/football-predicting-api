/**
 * @file matches.controller.ts
 * @description RESTful endpoints for browsing matches.
 * Supports filtering by league, status, and date range.
 */

import { Controller, Get, Param, Query, UseGuards, ParseUUIDPipe, }     from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery, } from "@nestjs/swagger";
import { JwtAuthGuard }                                                 from "../../common/guards/jwt-auth.guard";
import { MatchesService }                                               from "./matches.service";

@ApiTags("Matches")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("matches")
export class MatchesController {
  constructor(private readonly matchesService: MatchesService) {}

  @Get()
  @ApiOperation({ summary: "List matches with filters" })
  @ApiQuery({ name: "leagueId", required: false })
  @ApiQuery({ name: "status"  , required: false, enum: ["SCHEDULED", "LIVE", "FINISHED"] })
  @ApiQuery({ name: "date"    , required: false, description: "YYYY-MM-DD" })
  @ApiQuery({ name: "page"    , required: false, type: Number })
  @ApiQuery({ name: "limit"   , required: false, type: Number })
  @ApiResponse({ status: 200  , description: "List of matches" })
  async findAll(
    @Query("leagueId") leagueId?: string,
    @Query("status") status?    : string,
    @Query("date") date?        : string,
    @Query("page") page   = 1,
    @Query("limit") limit = 20
  ) {
    const result = await this.matchesService.findAll({
      leagueId,
      status,
      date,
      page,
      limit,
    });

    return {
      success: true,
      data   : result.matches,
      metadata: {
        timestamp: new Date().toISOString(),
        pagination: {
          page,
          limit,
          total: result.total,
          totalPages: Math.ceil(result.total / limit),
        },
      },
    };
  }

  @Get("sync")
  @ApiOperation({ summary: "Sync matches from external API" })
  @ApiResponse({ status: 200, description: "Matches synced" })
  async syncMatches() {
    const synced = await this.matchesService.syncFromExternalApi();
    return {
      success : true,
      data    : { syncedCount: synced },
      metadata: { timestamp: new Date().toISOString() },
    };
  }

  @Get(":id")
  @ApiOperation({ summary: "Get match details by ID" })
  @ApiResponse({ status: 200, description: "Match details" })
  @ApiResponse({ status: 404, description: "Match not found" })
  async findOne(@Param("id", ParseUUIDPipe) id: string) {
    const match = await this.matchesService.findById(id);
    return {
      success : true,
      data    : match,
      metadata: { timestamp: new Date().toISOString() },
    };
  }
}