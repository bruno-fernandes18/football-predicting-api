/**
 * @file users.repository.ts
 * @description Data access layer for users. Uses Prisma client.
 * Isolates persistence logic from business rules (Clean Architecture).
 */

import { Injectable }   from "@nestjs/common";
import { PrismaClient } from "@prisma/client";

@Injectable()
export class UsersRepository {
  private readonly prisma = new PrismaClient();

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async findByUsername(username: string) {
    return this.prisma.user.findUnique({ where: { username } });
  }

  async findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      include: { stats: true },
    });
  }

  async create(data: { email: string; username: string; passwordHash: string }) {
    return this.prisma.user.create({
      data: {
        ...data,
        stats: {
          create: {
            totalPredictions: 0,
            correctCount    : 0,
            wrongCount      : 0,
            streak          : 0,
            bestStreak      : 0,
          },
        },
      },
      include: { stats: true },
    });
  }
}