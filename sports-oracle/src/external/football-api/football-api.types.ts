/**
 * @file football-api.types.ts
 * @description Type definitions for API-Football responses and internal models.
 */

export interface FixtureResponse {
  response: ApiFixture[];
}

export interface ApiFixture {
  fixture: {
    id  : number;
    date: string;
    status: {
      long   : string;
      short  : string;
      elapsed: number | null;
    };
  };
  league: {
    id     : number;
    name   : string;
    country: string;
    season : number;
  };
  teams: {
    home: { id: number; name: string; logo: string; winner: boolean | null };
    away: { id: number; name: string; logo: string; winner: boolean | null };
  };
  goals: {
    home: number | null;
    away: number | null;
  };
}

export interface NormalizedFixture {
  externalId        : number;
  homeTeamExternalId: number;
  awayTeamExternalId: number;
  status            : string;
  homeScore         : number | null;
  awayScore         : number | null;
  matchDate         : string;
}