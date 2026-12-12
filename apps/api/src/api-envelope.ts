import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Injectable, type CallHandler, type ExecutionContext, type NestInterceptor } from "@nestjs/common";
import { HttpAdapterHost } from "@nestjs/core";
import { randomUUID } from "node:crypto";
import { map, type Observable } from "rxjs";

function metadata() {
  return { requestId: randomUUID(), timestamp: new Date().toISOString() };
}

@Injectable()
export class ApiEnvelopeInterceptor implements NestInterceptor {
  intercept(_context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(map((data: unknown) => ({ success: true, data, metadata: metadata() })));
  }
}

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  constructor(private readonly adapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const message = exception instanceof HttpException ? exception.message : "Internal server error";
    const code = status === 400 ? "VALIDATION_ERROR" : status === 404 ? "NOT_FOUND" : "REQUEST_ERROR";
    this.adapterHost.httpAdapter.reply(host.switchToHttp().getResponse(),
      { success: false, error: { code, message }, metadata: metadata() }, status);
  }
}
