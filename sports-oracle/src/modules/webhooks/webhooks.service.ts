/**
 * @file webhooks.service.ts
 * @description Processes incoming webhook payloads and triggers match sync.
 * Implements HMAC-SHA256 signature verification.
 */

import { Injectable, Logger } from "@nestjs/common";
import { ConfigService }      from "@nestjs/config";
import { createHmac }         from "crypto";
import { MatchesService }     from "../matches/matches.service";

@Injectable()
export class WebhooksService {
  private readonly logger = new Logger(WebhooksService.name);
  private readonly webhookSecret: string;

  constructor(
    private readonly config        : ConfigService,
    private readonly matchesService: MatchesService
  ) {
    this.webhookSecret = this.config.get<string>("JWT_SECRET", "webhook-secret");
  }

  /**
   * Verify HMAC-SHA256 signature of incoming webhook.
   */
  verifySignature(payload: any, signature: string): boolean {
    if (!signature) return false;

    const expected = createHmac("sha256", this.webhookSecret)
      .update(JSON.stringify(payload))
      .digest("hex");

    return expected === signature;
  }

  /**
   * Process match result from webhook and trigger sync.
   */
  async processMatchResult(payload: any) {
    this.logger.log(`Processing webhook for match: ${payload.matchId}`);
    await this.matchesService.syncFromExternalApi();
  }
}