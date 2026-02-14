import { Test, TestingModule } from "@nestjs/testing";
import { AuthController }      from "../auth.controller";
import { AuthService }         from "../auth.service";

describe("AuthController", () => {
  let controller : AuthController;
  let authService: Partial<Record<keyof AuthService, jest.Mock>>;

  beforeEach(async () => {
    authService = {
      register: jest.fn().mockResolvedValue({
        id      : "uuid-1",
        email   : "test@test.com",
        username: "player1",
      }),
      login: jest.fn().mockResolvedValue({
        accessToken: "jwt-token",
        tokenType  : "Bearer",
        expiresIn  : 3600,
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers  : [{ provide: AuthService, useValue: authService }],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it("should register a user and return success envelope", async () => {
    const result = await controller.register({
      email   : "test@test.com",
      username: "player1",
      password: "Str0ng@Pass",
    });

    expect(result.success).toBe(true);
    expect(result.data.username).toBe("player1");
  });

  it("should login and return token envelope", async () => {
    const result = await controller.login({
      email   : "test@test.com",
      password: "Str0ng@Pass",
    });

    expect(result.success).toBe(true);
    expect(result.data.accessToken).toBe("jwt-token");
  });
});