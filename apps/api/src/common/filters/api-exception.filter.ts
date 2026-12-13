import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from "@nestjs/common";
import { HttpAdapterHost } from "@nestjs/core";
import { responseMetadata } from "../http-metadata.js";

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  constructor(private readonly adapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const response = exception instanceof HttpException ? exception.getResponse() : null;
    const details = status === HttpStatus.BAD_REQUEST && typeof response === "object" && response !== null && "details" in response &&
      Array.isArray(response.details) && response.details.every(item => typeof item === "string") ? response.details as string[] : undefined;
    const message = details ? "Request validation failed" : exception instanceof HttpException ? exception.message : "Internal server error";
    const code = status === 400 ? "VALIDATION_ERROR" : status === 404 ? "NOT_FOUND" : "REQUEST_ERROR";
    this.adapterHost.httpAdapter.reply(host.switchToHttp().getResponse(),
      { success: false, error: { code, message, ...(details ? { details } : {}) }, metadata: responseMetadata() }, status);
  }
}
