/**
 * @file login.dto.ts
 * @description DTO for user login.
 */

import { IsEmail, IsString, MinLength } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class LoginDto {
  @ApiProperty({ example: "player@example.com" })
  @IsEmail()
  email: string;

  @ApiProperty({ example: "Str0ngP@ss!" })
  @IsString()
  @MinLength(8)
  password: string;
}