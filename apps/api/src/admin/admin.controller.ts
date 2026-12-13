import {
  Body, Controller, Delete, Get, Header, Param, ParseIntPipe, Patch, Post, Query, UploadedFile, UseGuards, UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { AdminService } from "./admin.service";
import { CreateCategoryDto, CreateProductDto, UpdateCategoryDto, UpdateOrderStatusDto, UpdateProductDto } from "./dto";
import { MAX_IMAGE_BYTES, saveImage, type UploadedImage } from "../common/uploads";
import type { OrderStatus } from "../generated/prisma/client";

const STATUSES = ["PENDING", "PREPARING", "DELIVERED", "CANCELLED"];

@Controller("admin")
@UseGuards(JwtAuthGuard)
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get("stats")
  stats() {
    return this.admin.stats();
  }

  @Get("insights")
  insights() {
    return this.admin.insights();
  }

  @Get("export/orders.csv")
  @Header("Content-Type", "text/csv; charset=utf-8")
  @Header("Content-Disposition", 'attachment; filename="commandes-solution-orthopedique.csv"')
  exportOrders() {
    return this.admin.ordersCsv();
  }

  // ---- Orders
  @Get("orders")
  orders(@Query("status") status?: string) {
    return this.admin.orders(status && STATUSES.includes(status) ? (status as OrderStatus) : undefined);
  }

  @Patch("orders/:number/status")
  setStatus(@Param("number") number: string, @Body() dto: UpdateOrderStatusDto) {
    return this.admin.setOrderStatus(number, dto.status);
  }

  // ---- Products
  @Get("products")
  products() {
    return this.admin.products();
  }

  @Get("products/:id")
  product(@Param("id") id: string) {
    return this.admin.product(id);
  }

  @Post("products")
  createProduct(@Body() dto: CreateProductDto) {
    return this.admin.createProduct(dto);
  }

  @Patch("products/:id")
  updateProduct(@Param("id") id: string, @Body() dto: UpdateProductDto) {
    return this.admin.updateProduct(id, dto);
  }

  @Delete("products/:id")
  deleteProduct(@Param("id") id: string) {
    return this.admin.deleteProduct(id);
  }

  // ---- Categories
  @Get("categories")
  categories() {
    return this.admin.categories();
  }

  @Post("categories")
  createCategory(@Body() dto: CreateCategoryDto) {
    return this.admin.createCategory(dto);
  }

  @Patch("categories/:id")
  updateCategory(@Param("id", ParseIntPipe) id: number, @Body() dto: UpdateCategoryDto) {
    return this.admin.updateCategory(id, dto);
  }

  @Delete("categories/:id")
  deleteCategory(@Param("id", ParseIntPipe) id: number) {
    return this.admin.deleteCategory(id);
  }

  // ---- Images
  @Post("uploads")
  @UseInterceptors(FileInterceptor("file", { limits: { fileSize: MAX_IMAGE_BYTES, files: 1 } }))
  async upload(@UploadedFile() file?: UploadedImage) {
    return { url: await saveImage(file) };
  }
}
