/**
 * @file main.ts
 * @description NestJS application bootstrap.
 * Configures Swagger, global pipes, CORS, Helmet, compression, and metrics.
 */

import { NestFactory }                    from "@nestjs/core";
import { ValidationPipe, Logger }         from "@nestjs/common";
import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger";
import helmet                             from "helmet";
import compression                        from "compression";
import { AppModule }                      from "./app.module";
import { HttpExceptionFilter }            from "./common/filters/http-exception.filter";
import { LoggingInterceptor }             from "./common/interceptors/logging.interceptor";

async function bootstrap() {
  const app    = await NestFactory.create(AppModule, {logger: ["log", "error", "warn", "debug"],});
  const logger = new Logger("Bootstrap");

  // ─── Security ───
  app.use(helmet());
  app.use(compression());
  app.enableCors({
    origin     : process.env.CORS_ORIGIN || "*",
    methods    : "GET,POST,PUT,PATCH,DELETE",
    credentials: true,
  });

  // ─── Global Prefix ───
  const prefix = process.env.API_PREFIX || "api/v1";
  app.setGlobalPrefix(prefix);

  // ─── Global Pipes (DTO validation) ───
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist           : true,
      forbidNonWhitelisted: true,
      transform           : true,
      transformOptions    : { enableImplicitConversion: true },
    })
  );

  // ─── Global Filters & Interceptors ───
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new LoggingInterceptor());

  // ─── Swagger / OpenAPI ───
  const swaggerConfig = new DocumentBuilder()
    .setTitle("Sports Oracle API")
    .setDescription("Predict football match outcomes and track your accuracy.")
    .setVersion("1.0.0")
    .addBearerAuth()
    .addTag("Auth", "Registration and authentication")
    .addTag("Matches", "Browse upcoming and past matches")
    .addTag("Predictions", "Create and view predictions")
    .addTag("Leaderboard", "Global accuracy rankings")
    .addTag("Health", "Service health checks")
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup(`${prefix}/docs`, app, document);

  // ─── Start ───
  const port = process.env.PORT || 3000;
  await app.listen(port, "0.0.0.0");

  logger.log(`Application running on http://localhost:${port}/${prefix}`);
  logger.log(`Swagger docs at http://localhost:${port}/${prefix}/docs`);
}

bootstrap();