import { Controller, Get, Param, Query } from "@nestjs/common";
import { SettingsService } from "../common/settings.service";
import { CatalogService } from "./catalog.service";
import { ProductQueryDto } from "./dto";

@Controller()
export class CatalogController {
  constructor(private readonly catalog: CatalogService, private readonly settings: SettingsService) {}

  @Get("health")
  health() {
    return { status: "ok" };
  }

  @Get("settings")
  getSettings() {
    return this.settings.get();
  }

  @Get("categories")
  categories() {
    return this.catalog.categories();
  }

  @Get("brands")
  brands() {
    return this.catalog.brands();
  }

  @Get("products")
  products(@Query() q: ProductQueryDto) {
    return this.catalog.list(q);
  }

  @Get("sitemap-products")
  sitemapProducts() {
    return this.catalog.sitemapProducts();
  }

  @Get("products/:slug")
  product(@Param("slug") slug: string) {
    return this.catalog.bySlug(slug);
  }
}
