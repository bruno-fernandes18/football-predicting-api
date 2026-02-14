import { Test, TestingModule } from "@nestjs/testing";
import { LeaderboardService }  from "../leaderboard.service";
import { RedisService }        from "../../../config/redis.config";

describe("LeaderboardService", () => {
  let service: LeaderboardService;
  let redis  : any;

  beforeEach(async () => {
    redis = {
      zrevrange: jest.fn(),
      zadd     : jest.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LeaderboardService,
        { provide: RedisService, useValue: redis },
      ],
    }).compile();

    service = module.get<LeaderboardService>(LeaderboardService);
  });

  it("should parse Redis sorted set rankings", async () => {
    redis.zrevrange.mockResolvedValue([
      "user-1", "15",
      "user-2", "12",
      "user-3", "8",
    ]);

    const result = await service.getGlobalRankings(10);

    expect(result).toHaveLength(3);
    expect(result[0]).toEqual({ rank: 1, userId: "user-1", score: 15 });
    expect(result[2]).toEqual({ rank: 3, userId: "user-3", score: 8 });
  });
});