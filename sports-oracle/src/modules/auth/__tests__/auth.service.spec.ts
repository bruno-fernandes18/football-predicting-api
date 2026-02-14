/**
 * @file auth.service.spec.ts
 * @description Unit tests for AuthService — TDD approach.
 */

import { Test, TestingModule }                      from "@nestjs/testing";
import { JwtService }                               from "@nestjs/jwt";
import { ConflictException, UnauthorizedException } from "@nestjs/common";
import * as bcrypt                                  from "bcrypt";
import { AuthService }                              from "../auth.service";
import { UsersService }                             from "../../users/users.service";

describe("AuthService", () => {
  let authService : AuthService;
  let usersService: Partial<Record<keyof UsersService, jest.Mock>>;
  let jwtService  : Partial<Record<keyof JwtService, jest.Mock>>;

  const mockUser = {
    id          : "uuid-123",
    email       : "test@test.com",
    username    : "testuser",
    passwordHash: "$2b$12$hashedpassword",
    createdAt   : new Date(),
    updatedAt   : new Date(),
  };

  beforeEach(async () => {
    usersService = {
      findByEmail   : jest.fn(),
      findByUsername: jest.fn(),
      findById      : jest.fn(),
      create        : jest.fn(),
    };

    jwtService = {
      sign: jest.fn().mockReturnValue("signed.jwt.token"),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: usersService },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
  });

  describe("register", () => {
    it("should register a new user successfully", async () => {
      usersService.findByEmail!.mockResolvedValue(null);
      usersService.findByUsername!.mockResolvedValue(null);
      usersService.create!.mockResolvedValue(mockUser);

      const result = await authService.register({
        email   : "test@test.com",
        username: "testuser",
        password: "Str0ng@Pass",
      });

      expect(result).toEqual({
        id      : mockUser.id,
        email   : mockUser.email,
        username: mockUser.username,
      });
      expect(usersService.create).toHaveBeenCalled();
    });

    it("should throw ConflictException if email exists", async () => {
      usersService.findByEmail!.mockResolvedValue(mockUser);

      await expect(
        authService.register({
          email   : "test@test.com",
          username: "newuser",
          password: "Str0ng@Pass",
        })
      ).rejects.toThrow(ConflictException);
    });

    it("should throw ConflictException if username exists", async () => {
      usersService.findByEmail!.mockResolvedValue(null);
      usersService.findByUsername!.mockResolvedValue(mockUser);

      await expect(
        authService.register({
          email   : "new@test.com",
          username: "testuser",
          password: "Str0ng@Pass",
        })
      ).rejects.toThrow(ConflictException);
    });
  });

  describe("login", () => {
    it("should return access token for valid credentials", async () => {
      const hashed = await bcrypt.hash("Str0ng@Pass", 12);
      usersService.findByEmail!.mockResolvedValue({ ...mockUser, passwordHash: hashed });

      const result = await authService.login({
        email   : "test@test.com",
        password: "Str0ng@Pass",
      });

      expect(result.accessToken).toBe("signed.jwt.token");
      expect(result.tokenType).toBe("Bearer");
      expect(jwtService.sign).toHaveBeenCalledWith({
        sub     : mockUser.id,
        email   : mockUser.email,
        username: mockUser.username,
      });
    });

    it("should throw UnauthorizedException for wrong email", async () => {
      usersService.findByEmail!.mockResolvedValue(null);

      await expect(
        authService.login({ email: "wrong@test.com", password: "anything" })
      ).rejects.toThrow(UnauthorizedException);
    });

    it("should throw UnauthorizedException for wrong password", async () => {
      usersService.findByEmail!.mockResolvedValue(mockUser);

      await expect(
        authService.login({ email: "test@test.com", password: "WrongPass1!" })
      ).rejects.toThrow(UnauthorizedException);
    });
  });
});