/**
 * @file seed-sports.ts
 * @description Seeds the database with leagues and teams from API-Football.
 * Targets: Brasileirão Série A (ID 71), then MLS, Premier League, J-League.
 */

import { PrismaClient } from "@prisma/client";
import axios            from "axios";

const prisma = new PrismaClient();

const API_URL = process.env.FOOTBALL_API_URL || "https://v3.football.api-sports.io";
const API_KEY = process.env.FOOTBALL_API_KEY || "";

const LEAGUES = [
  { externalId: 71 , name: "Brasileirão Série A", country: "Brazil" , season: 2026 },
  { externalId: 253, name: "Major League Soccer", country: "USA"    , season: 2026 },
  { externalId: 39 , name: "Premier League"     , country: "England", season: 2026 },
  { externalId: 98 , name: "J1 League"          , country: "Japan"  , season: 2026 },
];

async function fetchTeamsForLeague(leagueId: number, season: number) {
  const response = await axios.get(`${API_URL}/teams`, {
    headers: { "x-apisports-key": API_KEY },
    params : { league: leagueId, season },
  });
  return response.data.response || [];
}

async function seed() {
  console.log("[SEED] Starting database seeding...");
  for (const league of LEAGUES) {
    console.log(`[SEED] Processing league: ${league.name}`);
    const dbLeague = await prisma.league.upsert({
      where : { externalId: league.externalId },
      update: { season: league.season },
      create: {
        externalId: league.externalId,
        name      : league.name,
        country   : league.country,
        season    : league.season,
      },
    });

    try {
      const teams = await fetchTeamsForLeague(league.externalId, league.season);
      for (const entry of teams) {
        await prisma.team.upsert({
          where : { externalId: entry.team.id },
          update: { name: entry.team.name, logo: entry.team.logo },
          create: {
            externalId: entry.team.id,
            name      : entry.team.name,
            logo      : entry.team.logo,
          },
        });
      }
      console.log(`[SEED] Inserted ${teams.length} teams for ${league.name}`);
    } catch (error) {
      console.warn(`[SEED] Failed to fetch teams for ${league.name}:`, error);
    }
  }

  console.log("[SEED] Seeding complete.");
}

seed()
  .catch((e) => {
    console.error("[SEED] Fatal error:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());