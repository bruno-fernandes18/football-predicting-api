/**
 * @file predictions.controller.ts
 * @description CRUD endpoints for user predictions.
 * All routes require JWT authentication.
 */

import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";

import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from "@nestjs/swagger";

import { 
  JwtAuthGuard
} from "../../common/guards/jwt-auth.guard";

import {
  CurrentUser,
  JwtPayload,
} from "../../common/decorators/current-user.decorator";

import {
 PredictionsService 
} from "./predictions.service";

import {
 CreatePredictionDto
} from "./dto/create-prediction.dto";

@ApiTags("Predictions")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("predictions")
export class PredictionsController {
  constructor(private readonly predictionsService: PredictionsService) {}
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Create a prediction for a match" })
  @ApiResponse({ status: 201, description: "Prediction created" })
  @ApiResponse({ status: 400, description: "Match already started or finished" })
  @ApiResponse({ status: 409, description: "Prediction already exists for this match" })
  async create(
    @CurrentUser() user: JwtPayload,
    @Body() dto: CreatePredictionDto
  ) {
    const prediction = await this.predictionsService.create(user.sub, dto);
    return {
      success : true,
      data    : prediction,
      metadata: { timestamp: new Date().toISOString() },
    };
  }

  @Get("my")
  @ApiOperation({ summary: "Get all predictions for the authenticated user" })
  @ApiQuery({ name: "isCorrect", required: false, type: Boolean })
  @ApiQuery({ name: "page"     , required: false, type: Number })
  @ApiQuery({ name: "limit"    , required: false, type: Number })
  @ApiResponse({ status: 200, description: "User predictions list" })
  async getMyPredictions(
    @CurrentUser() user: JwtPayload,
    @Query("isCorrect") isCorrect?: boolean,
    @Query("page") page   = 1,
    @Query("limit") limit = 20
  ) {
    const result = await this.predictionsService.findByUser(user.sub, {
      isCorrect,
      page,
      limit,
    });

    return {
      success : true,
      data    : result.predictions,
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

  @Get("my/stats")
  @ApiOperation({ summary: "Get prediction accuracy stats for authenticated user" })
  @ApiResponse({ status: 200, description: "User stats" })
  async getMyStats(@CurrentUser() user: JwtPayload) {
    const stats = await this.predictionsService.getUserStats(user.sub);
    return {
      success : true,
      data    : stats,
      metadata: { timestamp: new Date().toISOString() },
    };
  }

  @Get("match/:matchId")
  @ApiOperation({ summary: "Get all predictions for a specific match" })
  @ApiResponse({ status: 200, description: "Match predictions" })
  async getByMatch(@Param("matchId", ParseUUIDPipe) matchId: string) {
    const predictions = await this.predictionsService.findByMatch(matchId);
    return {
      success : true,
      data    : predictions,
      metadata: { timestamp: new Date().toISOString() },
    };
  }
}