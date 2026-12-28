import { BadRequestException, Controller, Get, Param, Query } from "@nestjs/common";
import { ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from "@nestjs/swagger";
import { CatalogService } from "./catalog.service.js";

function integerQuery(value: string | undefined, fallback: number, max: number): number {
  if (value === undefined) return fallback;
  if (typeof value !== "string" || !/^(0|[1-9][0-9]*)$/.test(value) || Number(value) > max) {
    throw new BadRequestException("Invalid pagination parameter");
  }
  return Number(value);
}

function validateExerciseId(id: string): void {
  if (!/^[0-9]{4}$/.test(id)) throw new BadRequestException("Invalid exercise ID");
}

@Controller("catalog")
@ApiTags("Catalog")
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Get("release")
  @ApiOperation({ summary: "Get catalog release, checksum and media base URL" })
  @ApiResponse({ status: 200, description: "Release metadata" })
  release() { return this.catalog.release(); }

  @Get("exercises")
  @ApiOperation({ summary: "List and filter exercises with pagination" })
  @ApiQuery({ name: "offset", required: false, type: Number, minimum: 0, maximum: 100000 })
  @ApiQuery({ name: "limit", required: false, type: Number, minimum: 1, maximum: 100 })
  @ApiQuery({ name: "search", required: false, type: String })
  @ApiQuery({ name: "category", required: false, type: String })
  @ApiQuery({ name: "equipment", required: false, type: String })
  @ApiResponse({ status: 200, description: "Paginated exercise summaries" })
  list(
    @Query("offset") offset?: string,
    @Query("limit") limit?: string,
    @Query("search") search?: string,
    @Query("category") category?: string,
    @Query("equipment") equipment?: string,
  ) {
    if ([search, category, equipment].some(value => value !== undefined && (typeof value !== "string" || value.length > 100))) {
      throw new BadRequestException("Invalid catalog filter");
    }
    return this.catalog.list({ offset: integerQuery(offset, 0, 100000),
      limit: integerQuery(limit, 30, 100) || 30, search, category, equipment });
  }

  @Get("exercises/:id")
  @ApiOperation({ summary: "Get an exercise by its four-digit ID" })
  @ApiParam({ name: "id", example: "0001" })
  @ApiResponse({ status: 200, description: "Exercise details" })
  @ApiResponse({ status: 404, description: "Exercise not found" })
  get(@Param("id") id: string) {
    validateExerciseId(id);
    return this.catalog.get(id);
  }

  @Get("exercises/:id/related")
  @ApiOperation({ summary: "List up to six exercises with a shared target, muscle group, or body part" })
  @ApiParam({ name: "id", example: "0001" })
  @ApiResponse({ status: 200, description: "Ranked summaries without the source exercise" })
  @ApiResponse({ status: 404, description: "Exercise not found" })
  related(@Param("id") id: string) {
    validateExerciseId(id);
    return this.catalog.related(id);
  }
}
