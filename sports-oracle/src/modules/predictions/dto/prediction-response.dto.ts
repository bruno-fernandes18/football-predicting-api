import { ApiProperty } from "@nestjs/swagger";

export class PredictionResponseDto {
  @ApiProperty() id                          : string;
  @ApiProperty() matchId                     : string;
  @ApiProperty() predictedResult             : string;
  @ApiProperty({ nullable: true }) isCorrect : boolean | null;
  @ApiProperty({ nullable: true }) resolvedAt: string | null;
  @ApiProperty() createdAt                   : string;
  @ApiProperty() match: {
    homeTeam: { name: string };
    awayTeam: { name: string };
    status  : string;
    result  : string | null;
  };
}