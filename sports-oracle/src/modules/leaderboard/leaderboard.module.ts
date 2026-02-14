import { Module }                from "@nestjs/common";
import { LeaderboardController } from "./leaderboard.controller";
import { LeaderboardService }    from "./leaderboard.service";
import { RedisService }          from "../../config/redis.config";

@Module({
  controllers: [LeaderboardController],
  providers  : [LeaderboardService, RedisService],
  exports    : [LeaderboardService],
})
export class LeaderboardModule {}