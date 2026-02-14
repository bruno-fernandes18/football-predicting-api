import { Module }            from "@nestjs/common";
import { MatchesController } from "./matches.controller";
import { MatchesService }    from "./matches.service";
import { MatchesRepository } from "./matches.repository";
import { FootballApiModule } from "../../external/football-api/football-api.module";
import { RedisService }      from "../../config/redis.config";

@Module({
  imports    : [FootballApiModule],
  controllers: [MatchesController],
  providers  : [MatchesService, MatchesRepository, RedisService],
  exports    : [MatchesService],
})
export class MatchesModule {}