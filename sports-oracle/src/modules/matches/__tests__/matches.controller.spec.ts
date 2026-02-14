import { Test, TestingModule } from "@nestjs/testing";
import { MatchesController }   from "../matches.controller";
import { MatchesService }      from "../matches.service";

describe("MatchesController", () => {
  let controller: MatchesController;
  let service   : any;

  beforeEach(async () => {
    service = {
      findAll            : jest.fn().mockResolvedValue({ matches: [], total: 0 }),
      findById           : jest.fn().mockResolvedValue({ id: "1", status: "SCHEDULED" }),
      syncFromExternalApi: jest.fn().mockResolvedValue(10),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [MatchesController],
      providers  : [{ provide: MatchesService, useValue: service }],
    }).compile();

    controller = module.get<MatchesController>(MatchesController);
  });

  it("should return paginated matches", async () => {
    const result = await controller.findAll(undefined, undefined, undefined, 1, 20);
    expect(result.success).toBe(true);
    expect(result.metadata.pagination).toBeDefined();
  });

  it("should sync matches from external API", async () => {
    const result = await controller.syncMatches();
    expect(result.data.syncedCount).toBe(10);
  });
});