import { Controller, Get, Module } from "@nestjs/common";
import { CatalogController } from "./catalog/catalog.controller.js";
import { CatalogService } from "./catalog/catalog.service.js";

@Controller("health")
class HealthController {
  @Get() get() { return { status: "ok" }; }
}

@Module({ controllers: [HealthController, CatalogController], providers: [CatalogService] })
export class AppModule {}
