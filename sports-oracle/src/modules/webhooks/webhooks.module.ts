import { Module }             from "@nestjs/common";
import { WebhooksController } from "./webhooks.controller";
import { WebhooksService }    from "./webhooks.service";
import { MatchesModule }      from "../matches/matches.module";

@Module({
  imports    : [MatchesModule],
  controllers: [WebhooksController],
  providers  : [WebhooksService],
})
export class WebhooksModule {}