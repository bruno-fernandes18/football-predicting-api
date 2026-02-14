/**
 * @file matches.repository.ts
 * @description Data access layer for matches. Handles complex queries with
 * optimized filtering, pagination, and upsert logic.
 */

import { Injectable }                             from "@nestjs/common";
import { PrismaClient, MatchResult, MatchStatus } from "@prisma/client";

@Injectable()
export class MatchesRepository {
  private readonly prisma = new PrismaClient();

  async findAll(filters: {
    leagueId?: string;
    status?  : string;
    date?    : string;
    page     : number;
    limit    : number;
  }) {
    const where: any = {};

    if (filters.leagueId) where.leagueId = filters.leagueId;
    if (filters.status) where.status     = filters.status as MatchStatus;
    if (filters.date) {
      const start = new Date(filters.date);
      const end   = new Date(filters.date);
      end.setDate(end.getDate() + 1);
      where.matchDate = { gte: start, lt: end };
    }

    const [matches, total] = await Promise.all([
      this.prisma.match.findMany({
        where,
        include: {
          homeTeam: true,
          awayTeam: true,
          league  : true,
          _count  : { select: { predictions: true } },
        },
        orderBy: { matchDate: "asc" },
        skip: (filters.page - 1) * filters.limit,
        take: filters.limit,
      }),
      this.prisma.match.count({ where }),
    ]);

    return { matches, total };
  }

  async findById(id: string) {
    return this.prisma.match.findUnique({
      where: { id },
      include: {
        homeTeam: true,
        awayTeam: true,
        league  : true,
        predictions: {
          select: {
            id             : true,
            predictedResult: true,
            isCorrect      : true,
            user           : { select: { id: true, username: true } },
          },
        },
      },
    });
  }

  async getAllLeagues() {
    return this.prisma.league.findMany();
  }

  /**
   * Upsert a match from external fixture data.
   * Returns the previous status for event-driven resolution.
   */
  async upsertMatch(
    fixture: {
      externalId        : number;
      homeTeamExternalId: number;
      awayTeamExternalId: number;
      status            : string;
      homeScore         : number | null;
      awayScore         : number | null;
      matchDate         : string;
    },
    leagueId: string
  ) {
    const homeTeam = await this.prisma.team.findUnique({
      where: { externalId: fixture.homeTeamExternalId },
    });
    const awayTeam = await this.prisma.team.findUnique({
      where: { externalId: fixture.awayTeamExternalId },
    });

    if (!homeTeam || !awayTeam) {
      throw new Error(
        `Teams not found for fixture ${fixture.externalId}`
      );
    }

    // Determine result for finished matches
    let result: MatchResult | null = null;
    if (
      fixture.status === "FINISHED" &&
      fixture.homeScore !== null &&
      fixture.awayScore !== null
    ) {
      if (fixture.homeScore > fixture.awayScore) result = MatchResult.HOME_WIN;
      else if (fixture.homeScore < fixture.awayScore) result = MatchResult.AWAY_WIN;
      else result = MatchResult.DRAW;
    }

    // Get previous status before upsert
    const existing = await this.prisma.match.findUnique({
      where : { externalId: fixture.externalId },
      select: { status: true },
    });

    const match = await this.prisma.match.upsert({
      where: { externalId: fixture.externalId },
      update: {
        status   : fixture.status as MatchStatus,
        homeScore: fixture.homeScore,
        awayScore: fixture.awayScore,
        result,
      },
      create: {
        externalId: fixture.externalId,
        leagueId,
        homeTeamId: homeTeam.id,
        awayTeamId: awayTeam.id,
        status    : fixture.status as MatchStatus,
        homeScore : fixture.homeScore,
        awayScore : fixture.awayScore,
        result,
        matchDate : new Date(fixture.matchDate),
      },
      include: { homeTeam: true, awayTeam: true },
    });

    return {
      match,
      previousStatus: existing?.status || null,
    };
  }
}