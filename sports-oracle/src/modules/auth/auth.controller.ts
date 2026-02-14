/**
 * @file auth.controller.ts
 * @description Handles registration and login endpoints.
 * Implements JWT-based authentication flow with OAuth2-style token response.
 */

import { Controller, Post, Body, HttpCode, HttpStatus, UseGuards } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiBody }             from "@nestjs/swagger";
import { AuthService }                                             from "./auth.service";
import { RegisterDto }                                             from "./dto/register.dto";
import { LoginDto }                                                from "./dto/login.dto";

@ApiTags("Auth")
@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("register")
  @ApiOperation({ summary: "Register a new user" })
  @ApiResponse({ status: 201, description: "User registered successfully" })
  @ApiResponse({ status: 409, description: "Email or username already exists" })
  @ApiBody({ type: RegisterDto })
  async register(@Body() dto: RegisterDto) {
    const result = await this.authService.register(dto);
    return {
      success : true,
      data    : result,
      metadata: { timestamp: new Date().toISOString() },
    };
  }

  @Post("login")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Authenticate and receive JWT" })
  @ApiResponse({ status: 200, description: "Login successful" })
  @ApiResponse({ status: 401, description: "Invalid credentials" })
  @ApiBody({ type: LoginDto })
  async login(@Body() dto: LoginDto) {
    const tokens = await this.authService.login(dto);
    return {
      success : true,
      data    : tokens,
      metadata: { timestamp: new Date().toISOString() },
    };
  }
}