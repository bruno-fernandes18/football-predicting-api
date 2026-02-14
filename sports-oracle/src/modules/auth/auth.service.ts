/**
 * @file auth.service.ts
 * @description Core authentication logic.
 * Implements secure password hashing with bcrypt and JWT token generation.
 * Follows SRP: handles only auth concerns, delegates user persistence to UsersService.
 */

import {Injectable, ConflictException, UnauthorizedException, Logger,} from "@nestjs/common";
import { JwtService }                                                  from "@nestjs/jwt";
import * as bcrypt                                                     from "bcrypt";
import { UsersService }                                                from "../users/users.service";
import { RegisterDto }                                                 from "./dto/register.dto";
import { LoginDto }                                                    from "./dto/login.dto";

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly SALT_ROUNDS = 12;

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService  : JwtService
  ) {}

  /**
   * Register a new user with hashed password.
   */
  async register(dto: RegisterDto) {
    const existingByEmail = await this.usersService.findByEmail(dto.email);
    if (existingByEmail) {
      throw new ConflictException("Email already registered");
    }

    const existingByUsername = await this.usersService.findByUsername(dto.username);
    if (existingByUsername) {
      throw new ConflictException("Username already taken");
    }

    const passwordHash = await bcrypt.hash(dto.password, this.SALT_ROUNDS);
    const user = await this.usersService.create({
      email   : dto.email,
      username: dto.username,
      passwordHash,
    });

    this.logger.log(`User registered: ${user.username}`);

    return {
      id      : user.id,
      email   : user.email,
      username: user.username,
    };
  }

  /**
   * Validate credentials and return a signed JWT.
   */
  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const payload = {
      sub     : user.id,
      email   : user.email,
      username: user.username,
    };

    const accessToken = this.jwtService.sign(payload);

    this.logger.log(`User authenticated: ${user.username}`);

    return {
      accessToken,
      tokenType: "Bearer",
      expiresIn: 3600,
      user: {
        id      : user.id,
        email   : user.email,
        username: user.username,
      },
    };
  }

  /**
   * Validate a user by ID (used by JWT strategy).
   */
  async validateUserById(userId: string) {
    return this.usersService.findById(userId);
  }
}