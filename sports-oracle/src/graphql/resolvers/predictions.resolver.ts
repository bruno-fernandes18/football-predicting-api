/**
 * @file predictions.resolver.ts
 * @description GraphQL resolver for prediction queries.
 */

import { Resolver, Query, Args, Int, Context } from "@nestjs/graphql";
import { UseGuards } from "@nestjs/common";
import { JwtAuthGuard }       from "../../common/guards/jwt-auth.guard";
import { PredictionsService } from "../../modules/predictions/predictions.service";

@Resolver("Prediction")
export class PredictionsResolver {
  constructor(private readonly predictionsService: PredictionsService) {}

  @Query("myPredictions")
  @UseGuards(JwtAuthGuard)
  async myPredictions(
    @Args("page", { type: () => Int, defaultValue: 1 }) page: number,
    @Args("limit", { type: () => Int, defaultValue: 20 }) limit: number,
    @Context() ctx: any
  ) {
    const userId = ctx.req.user.sub;
    const result = await this.predictionsService.findByUser(userId, {
      page,
      limit,
    });

    return {
      items: result.predictions,
      total: result.total,
      page,
      totalPages: Math.ceil(result.total / limit),
    };
  }
}