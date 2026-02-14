/**
 * @file http-exception.filter.ts
 * @description Global exception filter. Standardizes all HTTP error responses
 * with a consistent JSON structure for the client.
 */

import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus, Logger,} from "@nestjs/common";
import { Request, Response }                                                        from "express";

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx      = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request  = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | object = "Internal server error";

    if (exception instanceof HttpException) {
      status                  = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      message =
        typeof exceptionResponse === "string"
          ? exceptionResponse
          : (exceptionResponse as any).message || exceptionResponse;
    }

    const errorResponse = {
      success   : false,
      statusCode: status,
      timestamp : new Date().toISOString(),
      path      : request.url,
      method    : request.method,
      error     : message,
    };

    this.logger.error(
      `${request.method} ${request.url} → ${status}`,
      exception instanceof Error ? exception.stack : String(exception)
    );

    response.status(status).json(errorResponse);
  }
}