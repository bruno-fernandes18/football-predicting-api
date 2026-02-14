/**
 * @file football-api.service.ts
 * @description Integration with API-Football (api-sports.io).
 * Provides fixtures, scores, and match statuses for multiple leagues.
 *
 * API      : https://www.api-football.com/documentation-v3
 * Free tier: 100 requests/day — sufficient for periodic sync.
 *
 * Leagues in project:
 * 1. Brasileirão Série A (ID: 71)
 * 2. MLS (ID: 253)
 * 3. Premier League (ID: 39)
 * 4. J1 League (ID: 98)
 */

import { Injectable, Logger, HttpException }  from "@nestjs/common";
import { ConfigService }                      from "@nestjs/config";
import axios, { AxiosInstance }               from "axios";
import { FixtureResponse, NormalizedFixture } from "./football-api.types";

@Injectable()
export class FootballApiService {
  private readonly logger = new Logger(FootballApiService.name);
  private readonly httpClient: AxiosInstance;

  constructor(private readonly config: ConfigService) {
    this.httpClient = axios.create({
      baseURL: this.config.get<string>("FOOTBALL_API_URL"),
      headers: {
        "x-apisports-key": this.config.get<string>("FOOTBALL_API_KEY"),
      },
      timeout: 10_000,
    });
  }

  /**
   * Fetch fixtures for a given league and season.
   * Maps the external API response to our internal domain model.
   * Adapter Pattern: isolates external API contract from internal representation.
   */
  async getFixtures(
    leagueExternalId: number,
    season: number
  ): Promise<NormalizedFixture[]> {
    try {
      this.logger.debug(
        `Fetching fixtures: league=${leagueExternalId}, season=${season}`
      );

      const response = await this.httpClient.get<FixtureResponse>(
        "/fixtures",
        {
          params: {
            league: leagueExternalId,
            season,
            // Fetch next 15 days of matches + recently finished
            from: this.formatDate(new Date()),
            to: this.formatDate(this.addDays(new Date(), 15)),
          },
        }
      );

      const fixtures = response.data.response || [];

      return fixtures.map((f) => this.normalizeFixture(f));
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(
          `API-Football error: ${error.response?.status} - ${error.message}`
        );
        throw new HttpException(
          `External API error: ${error.message}`,
          error.response?.status || 502
        );
      }
      throw error;
    }
  }

  /**
   * Normalize external fixture to internal format.
   */
  private normalizeFixture(raw: any): NormalizedFixture {
    return {
      externalId        : raw.fixture.id,
      homeTeamExternalId: raw.teams.home.id,
      awayTeamExternalId: raw.teams.away.id,
      status            : this.mapStatus(raw.fixture.status.short),
      homeScore         : raw.goals.home,
      awayScore         : raw.goals.away,
      matchDate         : raw.fixture.date,
    };
  }

  /**
   * Map API-Football status codes to our MatchStatus enum.
   */
  private mapStatus(apiStatus: string): string {
    const statusMap: Record<string, string> = {
      TBD : "SCHEDULED",
      NS  : "SCHEDULED",
      "1H": "LIVE",
      HT  : "LIVE",
      "2H": "LIVE",
      ET  : "LIVE",
      BT  : "LIVE",
      P   : "LIVE",
      SUSP: "LIVE",
      INT : "LIVE",
      FT  : "FINISHED",
      AET : "FINISHED",
      PEN : "FINISHED",
      PST : "POSTPONED",
      CANC: "CANCELLED",
      ABD : "CANCELLED",
      AWD : "FINISHED",
      WO  : "FINISHED",
    };

    return statusMap[apiStatus] || "SCHEDULED";
  }

  private formatDate(date: Date): string {
    return date.toISOString().split("T")[0];
  }

  private addDays(date: Date, days: number): Date {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  }
}