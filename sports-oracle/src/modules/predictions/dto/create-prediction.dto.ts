/**
 * @file create-prediction.dto.ts
 * @description DTO for creating a prediction. Validates match ID and outcome.
 */

import { IsUUID, IsEnum } from "class-validator";
import { ApiProperty }    from "@nestjs/swagger";

enum PredictedResult {
  HOME_WIN = "HOME_WIN",
  AWAY_WIN = "AWAY_WIN",
  DRAW     = "DRAW",
}

export class CreatePredictionDto {
  @ApiProperty({
    description: "UUID of the match to predict",
    example: "550e8400-e29b-41d4-a716-446655440000",
  })
  @IsUUID()
  matchId: string;

  @ApiProperty({
    description: "Predicted outcome",
    enum: PredictedResult,
    example: "HOME_WIN",
  })
  @IsEnum(PredictedResult, {
    message: "predictedResult must be HOME_WIN, AWAY_WIN, or DRAW",
  })
  predictedResult: PredictedResult;
}