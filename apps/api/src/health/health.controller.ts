import { Controller, Get, Header, Inject, ServiceUnavailableException } from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { PrismaService } from "../lib/prisma.service.js";

@Controller("health")
@ApiTags("Health")
export class HealthController {
  constructor(@Inject(PrismaService) private readonly db: Pick<PrismaService, "checkConnection">) {}

  @ApiOperation({ summary: "Check API process health" })
  @ApiResponse({ status: 200, description: "Process running" })
  @Get()
  get() {
    return { status: "ok" };
  }

  @Get("ready")
  @Header("Cache-Control", "no-store")
  @ApiOperation({ summary: "Check API database connectivity" })
  @ApiResponse({ status: 200, description: "Database reachable" })
  @ApiResponse({ status: 503, description: "Database unavailable" })
  async ready() {
    try {
      await this.db.checkConnection();
    } catch {
      throw new ServiceUnavailableException("Database unavailable");
    }
    return { status: "ok" };
  }
}
