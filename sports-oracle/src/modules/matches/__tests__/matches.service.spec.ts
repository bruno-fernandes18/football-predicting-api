import { Test, TestingModule } from "@nestjs/testing";
import { EventEmitter2 }       from "@nestjs/event-emitter";
import { NotFoundException }   from "@nestjs/common";
import { MatchesService }      from "../matches.service";
import { MatchesRepository }   from "../matches.repository";
import { FootballApiService }  from "../../../external/football-api/football-api.service";
import { RedisService }        from "../../../config/redis.config";

describe("MatchesService", () => {
  let service     : MatchesService;
  let repo        : any;
  let redis       : any;
  let footballApi : any;
  let eventEmitter: any;

  beforeEach(async () => {
    repo = {
      findAll      : jest.fn(),
      findById     : jest.fn(),
      getAllLeagues: jest.fn(),
      upsertMatch  : jest.fn(),
    };

    redis = {
      get: jest.fn().mockResolvedValue(null),
      set: jest.fn().mockResolvedValue(undefined),
      del: jest.fn().mockResolvedValue(undefined),
    };

    footballApi = {
      getFixtures: jest.fn(),
    };

    eventEmitter = {
      emit: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MatchesService,
        { provide: MatchesRepository, useValue: repo },
        { provide: RedisService, useValue: redis },
        { provide: FootballApiService, useValue: footballApi },
        { provide: EventEmitter2, useValue: eventEmitter },
      ],
    }).compile();

    service = module.get<MatchesService>(MatchesService);
  });

  describe("findAll", () => {
    it("should return cached data on cache hit", async () => {
      const cachedData = { matches: [{ id: "1" }], total: 1 };
      redis.get.mockResolvedValue(cachedData);

      const result = await service.findAll({ page: 1, limit: 20 });

      expect(result).toEqual(cachedData);
      expect(repo.findAll).not.toHaveBeenCalled();
    });

    it("should query DB and set cache on cache miss", async () => {
      const dbData = { matches: [{ id: "2" }], total: 1 };
      redis.get.mockResolvedValue(null);
      repo.findAll.mockResolvedValue(dbData);

      const result = await service.findAll({ page: 1, limit: 20 });

      expect(result).toEqual(dbData);
      expect(redis.set).toHaveBeenCalled();
    });
  });

  describe("findById", () => {
    it("should throw NotFoundException if match not found", async () => {
      redis.get.mockResolvedValue(null);
      repo.findById.mockResolvedValue(null);

      await expect(service.findById("nonexistent-uuid")).rejects.toThrow(
        NotFoundException
      );
    });
  });

  describe("syncFromExternalApi", () => {
    it("should emit match.finished event when match status changes to FINISHED", async () => {
      repo.getAllLeagues.mockResolvedValue([
        { id: "league-1", externalId: 71, name: "Brasileirão", season: 2024 },
      ]);

      footballApi.getFixtures.mockResolvedValue([
        {
          externalId        : 100,
          homeTeamExternalId: 1,
          awayTeamExternalId: 2,
          status            : "FINISHED",
          homeScore         : 2,
          awayScore         : 1,
          matchDate         : "2024-06-01T20:00:00Z",
        },
      ]);

      repo.upsertMatch.mockResolvedValue({
        match         : { id: "match-uuid", result: "HOME_WIN" },
        previousStatus: "LIVE",
      });

      await service.syncFromExternalApi();

      expect(eventEmitter.emit).toHaveBeenCalledWith("match.finished", {
        matchId: "match-uuid",
        result : "HOME_WIN",
      });
    });
  });
});