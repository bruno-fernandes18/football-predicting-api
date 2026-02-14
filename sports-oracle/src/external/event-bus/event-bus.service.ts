/**
 * @file event-bus.service.ts
 * @description Event audit logger. Stores all domain events in MongoDB
 * for observability, debugging, and event sourcing patterns.
 *
 * Uses MongoDB (NoSQL) for flexible schema event storage.
 */

import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from "@nestjs/common";
import { OnEvent }                                           from "@nestjs/event-emitter";
import mongoose                                              from "mongoose";

// MongoDB Schema for event audit log
const EventLogSchema = new mongoose.Schema(
  {
    eventType  : { type: String, required: true, index: true },
    payload    : { type: mongoose.Schema.Types.Mixed, required: true },
    timestamp  : { type: Date, default: Date.now, index: true },
    processedAt: { type: Date },
    status: {
      type   : String,
      enum   : ["received", "processed", "failed"],
      default: "received",
    },
  },
  { collection: "event_logs" }
);

const EventLog = mongoose.model("EventLog", EventLogSchema);

@Injectable()
export class EventBusService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(EventBusService.name);

  async onModuleInit() {
    try {
      const mongoUri =
        process.env.MONGO_URI ||
        "mongodb://mongo_user:mongo_pass@mongo:27017/sports_oracle_events?authSource=admin";

      await mongoose.connect(mongoUri);
      this.logger.log("MongoDB connected for event logging");
    } catch (error) {
      this.logger.warn("MongoDB connection failed. Event logging disabled.", error);
    }
  }

  async onModuleDestroy() {
    await mongoose.disconnect();
  }

  /**
   * Listen to all match.finished events and persist to MongoDB.
   */
  @OnEvent("match.finished")
  async logMatchFinished(payload: { matchId: string; result: string }) {
    await this.persistEvent("match.finished", payload);
  }

  /**
   * Generic event persistence.
   */
  private async persistEvent(eventType: string, payload: any) {
    try {
      await EventLog.create({
        eventType,
        payload,
        timestamp  : new Date(),
        status     : "processed",
        processedAt: new Date(),
      });
      this.logger.debug(`Event logged: ${eventType}`);
    } catch (error) {
      this.logger.error(`Failed to log event ${eventType}:`, error);
    }
  }
}