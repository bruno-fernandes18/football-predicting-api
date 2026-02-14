import { Test, TestingModule } from "@nestjs/testing";
import { UsersService }        from "../users.service";
import { UsersRepository }     from "../users.repository";

describe("UsersService", () => {
  let service: UsersService;
  let repo   : Partial<Record<keyof UsersRepository, jest.Mock>>;

  beforeEach(async () => {
    repo = {
      findByEmail   : jest.fn(),
      findByUsername: jest.fn(),
      findById      : jest.fn(),
      create        : jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: UsersRepository, useValue: repo },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it("should find user by email", async () => {
    const mockUser = { id: "1", email: "a@b.com", username: "ab" };
    repo.findByEmail!.mockResolvedValue(mockUser);

    const result = await service.findByEmail("a@b.com");
    expect(result).toEqual(mockUser);
    expect(repo.findByEmail).toHaveBeenCalledWith("a@b.com");
  });

  it("should create user with stats", async () => {
    const input = { email: "a@b.com", username: "ab", passwordHash: "hash" };
    const mockCreated = { id: "1", ...input, stats: { totalPredictions: 0 } };
    repo.create!.mockResolvedValue(mockCreated);

    const result = await service.create(input);
    expect(result.stats.totalPredictions).toBe(0);
  });
});