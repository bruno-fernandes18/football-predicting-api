import { ApiProperty } from "@nestjs/swagger";

export class MatchResponseDto {
  @ApiProperty() id                         : string;
  @ApiProperty() homeTeam                   : { id: string; name: string; logo: string };
  @ApiProperty() awayTeam                   : { id: string; name: string; logo: string };
  @ApiProperty() league                     : { id: string; name: string; country: string };
  @ApiProperty() status                     : string;
  @ApiProperty({ nullable: true }) homeScore: number | null;
  @ApiProperty({ nullable: true }) awayScore: number | null;
  @ApiProperty({ nullable: true }) result   : string | null;
  @ApiProperty() matchDate                  : string;
  @ApiProperty() predictionsCount           : number;
}