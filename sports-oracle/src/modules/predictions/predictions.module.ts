import { Module }                from "@nestjs/common";
import { PredictionsController } from "./predictions.controller";
import { PredictionsService }    from "./predictions.service";
import { PredictionsRepository } from "./predictions.repository";
import { MatchesModule }         from "../matches/matches.module";
import { RedisService }          from "../../config/redis.config";

@Module({
  imports    : [MatchesModule],
  controllers: [PredictionsController],
  providers  : [PredictionsService, PredictionsRepository, RedisService],
  exports    : [PredictionsService],
})
export class PredictionsModule {}