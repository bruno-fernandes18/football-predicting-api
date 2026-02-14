import { Test, TestingModule } from "@nestjs/testing";
import { ConfigService }       from "@nestjs/config";
import { FootballApiService }  from "../football-api.service";

// Mock axios
jest.mock("axios", () => ({
  create: jest.fn(() => ({
    get: jest.fn(),
  })),
  isAxiosError: jest.fn(() => false),
}));

describe("FootballApiService", () => {
  let service: FootballApiService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FootballApiService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              const config: Record<string, string> = {
                FOOTBALL_API_URL: "https://v3.football.api-sports.io",
                FOOTBALL_API_KEY: "test-key",
              };
              return config[key];
            }),
          },
        },
      ],
    }).compile();

    service = module.get<FootballApiService>(FootballApiService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });

  it("should normalize fixture status correctly", () => {
    // Access private method via prototype for testing
    const mapStatus = (service as any).mapStatus.bind(service);

    expect(mapStatus("NS")).toBe("SCHEDULED");
    expect(mapStatus("1H")).toBe("LIVE");
    expect(mapStatus("FT")).toBe("FINISHED");
    expect(mapStatus("PST")).toBe("POSTPONED");
    expect(mapStatus("CANC")).toBe("CANCELLED");
    expect(mapStatus("UNKNOWN")).toBe("SCHEDULED");
  });
});