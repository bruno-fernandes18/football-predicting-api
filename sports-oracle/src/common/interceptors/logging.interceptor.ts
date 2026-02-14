/**
 * @file logging.interceptor.ts
 * @description Global interceptor that logs every incoming request with timing info.
 * Feeds structured logs suitable for ELK/Loki/CloudWatch ingestion.
 */

import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Logger,} from "@nestjs/common";
import { Observable, tap }                                                    from "rxjs";
import { Request }                                                            from "express";

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger("HTTP");

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request         = context.switchToHttp().getRequest<Request>();
    const { method, url } = request;
    const now             = Date.now();

    return next.handle().pipe(
      tap(() => {
        const response = context.switchToHttp().getResponse();
        const duration = Date.now() - now;
        this.logger.log(
          `${method} ${url} → ${response.statusCode} [${duration}ms]`
        );
      })
    );
  }
}