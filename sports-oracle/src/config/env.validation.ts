/**
 * @file env.validation.ts
 * @description Validates all required environment variables at startup using Joi.
 * Fail-fast approach: app won't start with invalid config.
 */

import * as Joi from "joi";

export const envValidationSchema = Joi.object({
  NODE_ENV        : Joi.string().valid("development", "production", "test").default("development"),
  
  PORT            : Joi.number().default(3000),
  API_PREFIX      : Joi.string().default("api/v1"),

  DATABASE_URL    : Joi.string().required(),

  REDIS_HOST      : Joi.string().default("localhost"),
  REDIS_PORT      : Joi.number().default(6379),
  REDIS_TTL       : Joi.number().default(300),

  JWT_SECRET      : Joi.string().min(16).required(),
  JWT_EXPIRATION  : Joi.number().default(3600),

  FOOTBALL_API_KEY: Joi.string().required(),
  FOOTBALL_API_URL: Joi.string().uri().required(),

  METRICS_ENABLED : Joi.boolean().default(true),
});