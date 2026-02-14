/**
 * @file metrics.service.ts
 * @description Prometheus metrics collection.
 * Exposes custom counters, histograms, and gauges for API observability.
 */

import { Injectable, OnModuleInit }                            from "@nestjs/common";
import { collectDefaultMetrics, Counter, Histogram, Registry,} from "prom-client";

@Injectable()
export class MetricsService implements OnModuleInit {
  public readonly registry = new Registry();
  public readonly httpRequestsTotal      : Counter;
  public readonly httpRequestDuration    : Histogram;
  public readonly predictionsCreatedTotal: Counter;
  public readonly cacheHitsTotal         : Counter;
  public readonly cacheMissesTotal       : Counter;

  constructor() {
    this.httpRequestsTotal = new Counter({
      name      : "http_requests_total",
      help      : "Total HTTP requests",
      labelNames: ["method", "route", "status"],
      registers : [this.registry],
    });

    this.httpRequestDuration = new Histogram({
      name      : "http_request_duration_seconds",
      help      : "HTTP request duration in seconds",
      labelNames: ["method", "route"],
      buckets   : [0.01, 0.05, 0.1, 0.5, 1, 2, 5],
      registers : [this.registry],
    });

    this.predictionsCreatedTotal = new Counter({
      name     : "predictions_created_total",
      help     : "Total predictions created",
      registers: [this.registry],
    });

    this.cacheHitsTotal = new Counter({
      name     : "cache_hits_total",
      help     : "Total Redis cache hits",
      registers: [this.registry],
    });

    this.cacheMissesTotal = new Counter({
      name     : "cache_misses_total",
      help     : "Total Redis cache misses",
      registers: [this.registry],
    });
  }

  onModuleInit() {
    collectDefaultMetrics({ register: this.registry });
  }

  /**
   * Returns all metrics in Prometheus text format.
   */
  async getMetrics(): Promise<string> {
    return this.registry.metrics();
  }
}