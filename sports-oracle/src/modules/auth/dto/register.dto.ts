/**
 * @file register.dto.ts
 * @description DTO for user registration with strict validation rules.
 */

import { IsEmail, IsString, MinLength, MaxLength, Matches } from "class-validator";
import { ApiProperty }                                      from "@nestjs/swagger";

export class RegisterDto {
  @ApiProperty({ example: "player@example.com" })
  @IsEmail({}, { message: "Invalid email format" })
  email: string;

  @ApiProperty({ example: "oracle_master", minLength: 3, maxLength: 30 })
  @IsString()
  @MinLength(3)
  @MaxLength(30)
  @Matches(/^[a-zA-Z0-9_]+$/, {
    message: "Username must contain only letters, numbers, and underscores",
  })
  username: string;

  @ApiProperty({ example: "Str0ngP@ss!", minLength: 8 })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/, {
    message:
      "Password must include uppercase, lowercase, number, and special character",
  })
  password: string;
}