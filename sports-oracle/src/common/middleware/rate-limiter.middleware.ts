/**
 * @file rate-limiter.middleware.ts
 * @description Simple in-memory sliding window rate limiter.
 * In production, this should be backed by Redis for distributed environments.
 */

import { Injectable, NestMiddleware, HttpStatus } from "@nestjs/common";
import { Request, Response, NextFunction }        from "express";

@Injectable()
export class RateLimiterMiddleware implements NestMiddleware {
  private readonly windowMs    = 60_000; // 1 minute
  private readonly maxRequests = 100;
  private readonly clients     = new Map<string, { count: number; resetTime: number }>();

  use(req: Request, res: Response, next: NextFunction): void {
    const ip     = req.ip || "unknown";
    const now    = Date.now();
    const client = this.clients.get(ip);

    if (!client || now > client.resetTime) {
      this.clients.set(ip, { count: 1, resetTime: now + this.windowMs });
      return next();
    }

    if (client.count >= this.maxRequests) {
      res.status(HttpStatus.TOO_MANY_REQUESTS).json({
        success   : false,
        statusCode: 429,
        error     : "Too many requests. Please try again later.",
      });
      return;
    }

    client.count++;
    next();
  }
}