import "reflect-metadata";
import { HttpAdapterHost, NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";
import { ApiEnvelopeInterceptor } from "./common/interceptors/api-envelope.interceptor.js";
import { ApiExceptionFilter } from "./common/filters/api-exception.filter.js";
import { createApiValidationPipe } from "./common/pipes/api-validation.pipe.js";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix("api/v1");
  app.useGlobalInterceptors(new ApiEnvelopeInterceptor());
  app.useGlobalFilters(new ApiExceptionFilter(app.get(HttpAdapterHost)));
  app.useGlobalPipes(createApiValidationPipe());
  const port = Number(process.env.PORT ?? "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
  await app.listen(port, "0.0.0.0");
}

void bootstrap();
