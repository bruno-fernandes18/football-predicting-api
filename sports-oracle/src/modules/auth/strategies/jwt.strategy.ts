/**
 * @file jwt.strategy.ts
 * @description Passport JWT strategy. Extracts and validates JWT from Authorization header.
 */

import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService }                     from "@nestjs/config";
import { PassportStrategy }                  from "@nestjs/passport";
import { ExtractJwt, Strategy }              from "passport-jwt";
import { AuthService }                       from "../auth.service";
import { JwtPayload }                        from "../../../common/decorators/current-user.decorator";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly config     : ConfigService,
    private readonly authService: AuthService
  ) {
    super({
      jwtFromRequest  : ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey     : config.get<string>("JWT_SECRET"),
    });
  }

  async validate(payload: JwtPayload): Promise<JwtPayload> {
    const user = await this.authService.validateUserById(payload.sub);
    if (!user) {
      throw new UnauthorizedException("User no longer exists");
    }
    return { sub: payload.sub, email: payload.email, username: payload.username };
  }
}