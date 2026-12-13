import { BadRequestException, Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, UseGuards } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { Transform, Type } from "class-transformer";
import { IsBoolean, IsDateString, IsIn, IsInt, IsNumber, IsOptional, IsString, Matches, Max, MaxLength, Min, ValidateIf } from "class-validator";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { toMillimes } from "../common/pricing";
import { PromoService } from "./promo.service";

const upper = ({ value }: { value: unknown }) => (typeof value === "string" ? value.trim().toUpperCase() : value);
const CODE = /^[A-Z0-9_-]{3,30}$/;

export class ValidatePromoDto {
  @Transform(upper) @IsString() @MaxLength(30) code: string;
  // Sous-total du panier : sert à l'AFFICHAGE seulement, la commande le recalcule côté serveur.
  @IsNumber() @Min(0) @Max(10_000_000) subtotal: number;
}

export class PromoDto {
  @Transform(upper) @Matches(CODE, { message: "Code : 3 à 30 lettres, chiffres, - ou _" }) code: string;
  @IsIn(["PERCENT", "FIXED"]) type: "PERCENT" | "FIXED";
  @Type(() => Number) @IsNumber({ maxDecimalPlaces: 3 }) @Min(0.001) @Max(100_000) value: number;
  @IsOptional() @Type(() => Number) @IsNumber({ maxDecimalPlaces: 3 }) @Min(0) @Max(1_000_000) minSubtotal?: number;
  @IsOptional() @ValidateIf((_, v) => v !== null && v !== "") @IsDateString() startsAt?: string | null;
  @IsOptional() @ValidateIf((_, v) => v !== null && v !== "") @IsDateString() endsAt?: string | null;
  @IsOptional() @ValidateIf((_, v) => v !== null) @Type(() => Number) @IsInt() @Min(1) @Max(1_000_000) maxUses?: number | null;
  @IsOptional() @IsBoolean() isActive?: boolean;
}

export class UpdatePromoDto {
  @IsOptional() @Transform(upper) @Matches(CODE) code?: string;
  @IsOptional() @IsIn(["PERCENT", "FIXED"]) type?: "PERCENT" | "FIXED";
  @IsOptional() @Type(() => Number) @IsNumber({ maxDecimalPlaces: 3 }) @Min(0.001) @Max(100_000) value?: number;
  @IsOptional() @Type(() => Number) @IsNumber({ maxDecimalPlaces: 3 }) @Min(0) @Max(1_000_000) minSubtotal?: number;
  @IsOptional() @ValidateIf((_, v) => v !== null && v !== "") @IsDateString() startsAt?: string | null;
  @IsOptional() @ValidateIf((_, v) => v !== null && v !== "") @IsDateString() endsAt?: string | null;
  @IsOptional() @ValidateIf((_, v) => v !== null) @Type(() => Number) @IsInt() @Min(1) @Max(1_000_000) maxUses?: number | null;
  @IsOptional() @IsBoolean() isActive?: boolean;
}

function checkPercent(type?: string, value?: number) {
  if (type === "PERCENT" && value !== undefined && value > 100) throw new BadRequestException("Un pourcentage ne peut pas dépasser 100");
}

@Controller("promo")
export class PromoPublicController {
  constructor(private readonly promos: PromoService) {}

  /** Limité en fréquence : évite de deviner des codes par force brute. */
  @Post("validate")
  @HttpCode(200)
  @Throttle({ default: { limit: 15, ttl: 60_000 } })
  validate(@Body() dto: ValidatePromoDto) {
    return this.promos.validate(dto.code, toMillimes(dto.subtotal));
  }
}

@Controller("admin/promos")
@UseGuards(JwtAuthGuard)
export class PromoAdminController {
  constructor(private readonly promos: PromoService) {}
  @Get() list() { return this.promos.list(); }
  @Post() create(@Body() dto: PromoDto) { checkPercent(dto.type, dto.value); return this.promos.create(dto); }
  @Patch(":id") update(@Param("id", ParseIntPipe) id: number, @Body() dto: UpdatePromoDto) { checkPercent(dto.type, dto.value); return this.promos.update(id, dto); }
  @Delete(":id") remove(@Param("id", ParseIntPipe) id: number) { return this.promos.remove(id); }
}
