import "reflect-metadata";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { HttpAdapterHost, NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { AppModule } from "./app.module.js";
import { ApiEnvelopeInterceptor } from "./common/interceptors/api-envelope.interceptor.js";
import { ApiExceptionFilter } from "./common/filters/api-exception.filter.js";
import { createApiValidationPipe } from "./common/pipes/api-validation.pipe.js";

async function bootstrap(): Promise<void> {
  if (!process.env.DATABASE_URL) {
    const envFile = fileURLToPath(new URL("../.env", import.meta.url));
    if (existsSync(envFile)) process.loadEnvFile(envFile);
  }
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const production = process.env.NODE_ENV === "production";
  const host = process.env.API_HOST ?? "0.0.0.0";
  if (production && host === "127.0.0.1") {
    // The local HTTPS proxy supplies the client IP for the per-IP throttler.
    app.set("trust proxy", "loopback");
  }
  app.enableShutdownHooks();
  app.setGlobalPrefix("api/v1");
  app.useGlobalInterceptors(new ApiEnvelopeInterceptor());
  app.useGlobalFilters(new ApiExceptionFilter(app.get(HttpAdapterHost)));
  app.useGlobalPipes(createApiValidationPipe());
  if (!production) {
    const config = new DocumentBuilder()
      .setTitle("Olympic API")
      .setDescription("Exercise catalog and account API. Responses use { success, data, metadata }; errors use { success, error, metadata }.")
      .setVersion("1.0")
      .addBearerAuth()
      .build();
    SwaggerModule.setup("api/docs", app, () => SwaggerModule.createDocument(app, config), { jsonDocumentUrl: "api/docs-json" });
  }
  const port = Number(process.env.PORT ?? "3001");
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
  await app.listen(port, host);
}

void bootstrap();
