import { Test, TestingModule }                    from "@nestjs/testing";
import { BadRequestException, ConflictException } from "@nestjs/common";
import { PredictionsService }                     from "../predictions.service";
import { PredictionsRepository }                  from "../predictions.repository";
import { MatchesService }                         from "../../matches/matches.service";
import { RedisService }                           from "../../../config/redis.config";

describe("PredictionsService", () => {
  let service       : PredictionsService;
  let repo          : any;
  let matchesService: any;
  let redis         : any;

  const userId  = "user-uuid-1";
  const matchId = "match-uuid-1";

  beforeEach(async () => {
    repo = {
      create            : jest.fn(),
      findByUserAndMatch: jest.fn(),
      findByMatch       : jest.fn(),
      findByUser        : jest.fn(),
      getUserStats      : jest.fn(),
      resolve           : jest.fn(),
      updateUserStats   : jest.fn(),
    };

    matchesService = {
      findById: jest.fn(),
    };

    redis = {
      del : jest.fn().mockResolvedValue(undefined),
      zadd: jest.fn().mockResolvedValue(undefined),
      get : jest.fn().mockResolvedValue(null),
      set : jest.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PredictionsService,
        { provide: PredictionsRepository, useValue: repo },
        { provide: MatchesService       , useValue: matchesService },
        { provide: RedisService         , useValue: redis },
      ],
    }).compile();

    service = module.get<PredictionsService>(PredictionsService);
  });

  describe("create", () => {
    it("should create prediction for a SCHEDULED match", async () => {
      matchesService.findById.mockResolvedValue({
        id    : matchId,
        status: "SCHEDULED",
      });
      repo.findByUserAndMatch.mockResolvedValue(null);
      repo.create.mockResolvedValue({
        id: "pred-1",
        userId,
        matchId,
        predictedResult: "HOME_WIN",
      });

      const result = await service.create(userId, {
        matchId,
        predictedResult: "HOME_WIN" as any,
      });

      expect(result.predictedResult).toBe("HOME_WIN");
      expect(repo.create).toHaveBeenCalled();
    });

    it("should throw BadRequestException if match is not SCHEDULED", async () => {
      matchesService.findById.mockResolvedValue({
        id    : matchId,
        status: "LIVE",
      });

      await expect(
        service.create(userId, {
          matchId,
          predictedResult: "HOME_WIN" as any,
        })
      ).rejects.toThrow(BadRequestException);
    });

    it("should throw ConflictException if prediction already exists", async () => {
      matchesService.findById.mockResolvedValue({
        id    : matchId,
        status: "SCHEDULED",
      });
      repo.findByUserAndMatch.mockResolvedValue({ id: "existing-pred" });

      await expect(
        service.create(userId, {
          matchId,
          predictedResult: "DRAW" as any,
        })
      ).rejects.toThrow(ConflictException);
    });
  });

  describe("handleMatchFinished", () => {
    it("should resolve predictions and update stats", async () => {
      repo.findByMatch.mockResolvedValue([
        {
          id             : "pred-1",
          userId         : "user-1",
          predictedResult: "HOME_WIN",
          isCorrect      : null,
        },
        {
          id             : "pred-2",
          userId         : "user-2",
          predictedResult: "DRAW",
          isCorrect      : null,
        },
      ]);

      repo.resolve.mockResolvedValue({});
      repo.updateUserStats.mockResolvedValue({});
      repo.getUserStats.mockResolvedValue({ correctCount: 5 });

      await service.handleMatchFinished({
        matchId: "match-1",
        result : "HOME_WIN",
      });

      // First prediction is correct (HOME_WIN === HOME_WIN)
      expect(repo.resolve).toHaveBeenCalledWith("pred-1", true);
      // Second prediction is wrong (DRAW !== HOME_WIN)
      expect(repo.resolve).toHaveBeenCalledWith("pred-2", false);
      expect(repo.updateUserStats).toHaveBeenCalledTimes(2);
    });
  });
});