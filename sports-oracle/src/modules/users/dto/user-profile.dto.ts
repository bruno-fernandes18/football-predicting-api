import { ApiProperty } from "@nestjs/swagger";

export class UserProfileDto {
  @ApiProperty() id              : string;
  @ApiProperty() email           : string;
  @ApiProperty() username        : string;
  @ApiProperty() totalPredictions: number;
  @ApiProperty() correctCount    : number;
  @ApiProperty() wrongCount      : number;
  @ApiProperty() accuracy        : number;
  @ApiProperty() streak          : number;
  @ApiProperty() bestStreak      : number;
}