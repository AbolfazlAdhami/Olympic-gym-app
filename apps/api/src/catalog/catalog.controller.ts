import { BadRequestException, Controller, Get, Param, Query } from "@nestjs/common";
import { CatalogService } from "./catalog.service.js";

function integerQuery(value: string | undefined, fallback: number, max: number): number {
  if (value === undefined) return fallback;
  if (!/^(0|[1-9][0-9]*)$/.test(value) || Number(value) > max) {
    throw new BadRequestException("Invalid pagination parameter");
  }
  return Number(value);
}

@Controller("catalog")
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Get("release") release() { return this.catalog.release(); }

  @Get("exercises") list(
    @Query("offset") offset?: string,
    @Query("limit") limit?: string,
    @Query("search") search?: string,
    @Query("category") category?: string,
    @Query("equipment") equipment?: string,
  ) {
    if ([search, category, equipment].some(value => value !== undefined && value.length > 100)) {
      throw new BadRequestException("Filter is too long");
    }
    return this.catalog.list({ offset: integerQuery(offset, 0, 100000),
      limit: integerQuery(limit, 30, 100) || 30, search, category, equipment });
  }

  @Get("exercises/:id") get(@Param("id") id: string) {
    if (!/^[0-9]{4}$/.test(id)) throw new BadRequestException("Invalid exercise ID");
    return this.catalog.get(id);
  }
}
