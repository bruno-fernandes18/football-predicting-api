/**
 * @file app.e2e-spec.ts
 * @description End-to-end tests for the Sports Oracle API.
 * Tests the full request lifecycle: registration → login → predict → check.
 */

import { Test, TestingModule }              from "@nestjs/testing";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import * as request                         from "supertest";
import { AppModule }                        from "../src/app.module";

describe("Sports Oracle API (e2e)", () => {
  let app        : INestApplication;
  let accessToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix("api/v1");
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      })
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe("Health", () => {
    it("GET /api/v1/health → 200", () => {
      return request(app.getHttpServer())
        .get("/api/v1/health")
        .expect(200)
        .expect((res) => {
          expect(res.body.status).toBe("ok");
        });
    });
  });

  describe("Auth Flow", () => {
    const testUser = {
      email   : `e2e_${Date.now()}@test.com`,
      username: `e2e_user_${Date.now()}`,
      password: "T3st@Pass!",
    };

    it("POST /api/v1/auth/register → 201", () => {
      return request(app.getHttpServer())
        .post("/api/v1/auth/register")
        .send(testUser)
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.email).toBe(testUser.email);
        });
    });

    it("POST /api/v1/auth/register (duplicate) → 409", () => {
      return request(app.getHttpServer())
        .post("/api/v1/auth/register")
        .send(testUser)
        .expect(409);
    });

    it("POST /api/v1/auth/login → 200 + JWT", () => {
      return request(app.getHttpServer())
        .post("/api/v1/auth/login")
        .send({ email: testUser.email, password: testUser.password })
        .expect(200)
        .expect((res) => {
          expect(res.body.data.accessToken).toBeDefined();
          expect(res.body.data.tokenType).toBe("Bearer");
          accessToken = res.body.data.accessToken;
        });
    });

    it("POST /api/v1/auth/login (wrong password) → 401", () => {
      return request(app.getHttpServer())
        .post("/api/v1/auth/login")
        .send({ email: testUser.email, password: "WrongPass1!" })
        .expect(401);
    });
  });

  describe("Protected Routes (without JWT)", () => {
    it("GET /api/v1/matches → 401", () => {
      return request(app.getHttpServer())
        .get("/api/v1/matches")
        .expect(401);
    });

    it("GET /api/v1/predictions/my → 401", () => {
      return request(app.getHttpServer())
        .get("/api/v1/predictions/my")
        .expect(401);
    });

    it("GET /api/v1/leaderboard → 401", () => {
      return request(app.getHttpServer())
        .get("/api/v1/leaderboard")
        .expect(401);
    });
  });

  describe("Protected Routes (with JWT)", () => {
    it("GET /api/v1/matches → 200", () => {
      return request(app.getHttpServer())
        .get("/api/v1/matches")
        .set("Authorization", `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(Array.isArray(res.body.data)).toBe(true);
        });
    });

    it("GET /api/v1/predictions/my → 200", () => {
      return request(app.getHttpServer())
        .get("/api/v1/predictions/my")
        .set("Authorization", `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
        });
    });

    it("GET /api/v1/predictions/my/stats → 200", () => {
      return request(app.getHttpServer())
        .get("/api/v1/predictions/my/stats")
        .set("Authorization", `Bearer ${accessToken}`)
        .expect(200);
    });

    it("GET /api/v1/leaderboard → 200", () => {
      return request(app.getHttpServer())
        .get("/api/v1/leaderboard")
        .set("Authorization", `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(Array.isArray(res.body.data)).toBe(true);
        });
    });

    it("POST /api/v1/predictions (invalid DTO) → 400", () => {
      return request(app.getHttpServer())
        .post("/api/v1/predictions")
        .set("Authorization", `Bearer ${accessToken}`)
        .send({ matchId: "not-a-uuid", predictedResult: "INVALID" })
        .expect(400);
    });
  });
});