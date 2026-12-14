import { Controller, Get } from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";

@Controller("health")
@ApiTags("Health")
export class HealthController {
  @ApiOperation({ summary: "Check API process health" })
  @ApiResponse({ status: 200, description: "Process running" })
  @Get() get() { return { status: "ok" }; }
}
