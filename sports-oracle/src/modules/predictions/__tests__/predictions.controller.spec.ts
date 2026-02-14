import { Test, TestingModule }   from "@nestjs/testing";
import { PredictionsController } from "../predictions.controller";
import { PredictionsService }    from "../predictions.service";

describe("PredictionsController", () => {
  let controller: PredictionsController;
  let service   : any;

  const mockUser = { sub: "user-1", email: "a@b.com", username: "player1" };

  beforeEach(async () => {
    service = {
      create: jest.fn().mockResolvedValue({
        id             : "pred-1",
        predictedResult: "HOME_WIN",
      }),
      findByUser: jest.fn().mockResolvedValue({
        predictions: [],
        total      : 0,
      }),
      getUserStats: jest.fn().mockResolvedValue({
        totalPredictions: 10,
        correctCount    : 7,
      }),
      findByMatch       : jest.fn().mockResolvedValue([]),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [PredictionsController],
      providers  : [{ provide: PredictionsService, useValue: service }],
    }).compile();

    controller = module.get<PredictionsController>(PredictionsController);
  });

  it("should create a prediction", async () => {
    const result = await controller.create(mockUser, {
      matchId        : "match-1",
      predictedResult: "HOME_WIN" as any,
    });

    expect(result.success).toBe(true);
    expect(result.data.predictedResult).toBe("HOME_WIN");
  });

  it("should return user stats", async () => {
    const result = await controller.getMyStats(mockUser);
    expect(result.data.totalPredictions).toBe(10);
    expect(result.data.correctCount).toBe(7);
  });
});