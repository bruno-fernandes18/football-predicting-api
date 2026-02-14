/**
 * @file app.module.ts
 * @description Root application module. Composes all feature modules.
 * Uses NestJS Dependency Injection container as the composition root.
 */

import { Module }                           from "@nestjs/common";
import { ConfigModule }                     from "@nestjs/config";
import { EventEmitterModule }               from "@nestjs/event-emitter";
import { GraphQLModule }                    from "@nestjs/graphql";
import { ApolloDriver, ApolloDriverConfig } from "@nestjs/apollo";
import { join }                             from "path";
import { envValidationSchema }              from "./config/env.validation";
import { AuthModule }                       from "./modules/auth/auth.module";
import { UsersModule }                      from "./modules/users/users.module";
import { MatchesModule }                    from "./modules/matches/matches.module";
import { PredictionsModule }                from "./modules/predictions/predictions.module";
import { LeaderboardModule }                from "./modules/leaderboard/leaderboard.module";
import { WebhooksModule }                   from "./modules/webhooks/webhooks.module";
import { HealthModule }                     from "./modules/health/health.module";
import { FootballApiModule }                from "./external/football-api/football-api.module";
import { EventBusModule }                   from "./external/event-bus/event-bus.module";
import { MetricsModule }                    from "./metrics/metrics.module";

@Module({
  imports: [
    // ─── Configuration with Joi validation ───
    ConfigModule.forRoot({
      isGlobal        : true,
      envFilePath     : ".env",
      validationSchema: envValidationSchema,
    }),

    // ─── Event-Driven Architecture ───
    EventEmitterModule.forRoot(),

    // ─── GraphQL (Schema-First) ───
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver    : ApolloDriver,
      typePaths : [join(__dirname, "graphql/**/*.graphql")],
      playground: process.env.NODE_ENV !== "production",
    }),

    // ─── Feature Modules ───
    AuthModule,
    UsersModule,
    MatchesModule,
    PredictionsModule,
    LeaderboardModule,
    WebhooksModule,
    HealthModule,

    // ─── External / Infrastructure ───
    FootballApiModule,
    EventBusModule,
    MetricsModule,
  ],
})
export class AppModule {}