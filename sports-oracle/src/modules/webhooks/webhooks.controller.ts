/**
 * @file webhooks.controller.ts
 * @description Webhook endpoint for receiving external match result notifications.
 * Implements HMAC signature validation for security.
 */

import { Controller, Post, Body, Headers, HttpCode, HttpStatus, UnauthorizedException, Logger, } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse }                                                    from "@nestjs/swagger";
import { WebhooksService }                                                                       from "./webhooks.service";

@ApiTags("Webhooks")
@Controller("webhooks")
export class WebhooksController {
  private readonly logger = new Logger(WebhooksController.name);

  constructor(private readonly webhooksService: WebhooksService) {}

  @Post("match-result")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Receive match result webhook" })
  @ApiResponse({ status: 200, description: "Webhook processed" })
  @ApiResponse({ status: 401, description: "Invalid webhook signature" })
  async handleMatchResult(
    @Body() body: any,
    @Headers("x-webhook-signature") signature: string
  ) {
    // Validate signature
    const isValid = this.webhooksService.verifySignature(body, signature);
    if (!isValid) {
      this.logger.warn("Invalid webhook signature received");
      throw new UnauthorizedException("Invalid webhook signature");
    }

    await this.webhooksService.processMatchResult(body);

    return { received: true };
  }
}