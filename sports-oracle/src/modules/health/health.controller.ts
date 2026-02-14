/**
 * @file health.controller.ts
 * @description Health check endpoint for Docker, Kubernetes, and load balancers.
 * Uses NestJS Terminus for standardized health indicators.
 */

import { Controller, Get }                                    from "@nestjs/common";
import { ApiTags, ApiOperation }                              from "@nestjs/swagger";
import { HealthCheck, HealthCheckService, HealthCheckResult,} from "@nestjs/terminus";

@ApiTags("Health")
@Controller("health")
export class HealthController {
  constructor(private readonly health: HealthCheckService) {}

  @Get()
  @HealthCheck()
  @ApiOperation({ summary: "Service health check" })
  async check(): Promise<HealthCheckResult> {
    return this.health.check([
      // Add custom health indicators here (DB, Redis, etc.)
      () =>
        Promise.resolve({
          api: { status: "up" as const },
        }),
    ]);
  }
}