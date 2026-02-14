/**
 * @file jwt-auth.guard.ts
 * @description Guard that enforces JWT authentication on protected routes.
 * Extends Passport's AuthGuard for the 'jwt' strategy.
 */

import { Injectable, ExecutionContext, UnauthorizedException } from "@nestjs/common";
import { AuthGuard }                                           from "@nestjs/passport";

@Injectable()
export class JwtAuthGuard extends AuthGuard("jwt") {
  handleRequest<T>(err: Error | null, user: T, info: Error | null): T {
    if (err || !user) {
      throw new UnauthorizedException(
        info?.message || "Authentication required. Please provide a valid JWT token."
      );
    }
    return user;
  }
}