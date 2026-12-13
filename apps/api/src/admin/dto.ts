import { Type } from "class-transformer";
import {
  ArrayMaxSize, IsArray, IsBoolean, IsIn, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Matches, Max, MaxLength,
  Min, ValidateIf, ValidateNested,
} from "class-validator";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
// Images: a file uploaded through the admin (/uploads/…), a bundled one (/products/…, /placeholder.svg) or an https URL.
const IMAGE = /^(\/(uploads|products)\/[\w.-]+|\/placeholder\.svg|https:\/\/[^\s]+)$/;
const IMAGE_MSG = "Image invalide";

export class UpdateOrderStatusDto {
  @IsIn(["PENDING", "PREPARING", "DELIVERED", "CANCELLED"]) status: "PENDING" | "PREPARING" | "DELIVERED" | "CANCELLED";
}

export class SpecDto {
  @IsString() @IsNotEmpty() @MaxLength(80) label: string;
  @IsString() @IsNotEmpty() @MaxLength(200) value: string;
}

export class CreateProductDto {
  @IsString() @IsNotEmpty() @MaxLength(120) name: string;
  @IsString() @IsNotEmpty() @MaxLength(60) brand: string;
  @Type(() => Number) @IsInt() @Min(1) categoryId: number;
  // Generated from the name when omitted.
  @IsOptional() @Matches(SLUG, { message: "Adresse invalide (minuscules, chiffres et tirets)" }) @MaxLength(120) slug?: string;
  // Generated from the slug when omitted.
  @IsOptional() @IsString() @IsNotEmpty() @MaxLength(40) reference?: string;
  @IsString() @MaxLength(200) short: string;
  @IsString() @MaxLength(5000) description: string;
  @Type(() => Number) @IsNumber({ maxDecimalPlaces: 3 }) @Min(0) @Max(1_000_000) price: number;
  @IsOptional() @ValidateIf((_, v) => v !== null) @Type(() => Number) @IsNumber({ maxDecimalPlaces: 3 }) @Min(0) @Max(1_000_000)
  oldPrice?: number | null;
  @IsOptional() @Matches(IMAGE, { message: IMAGE_MSG }) @MaxLength(500) image?: string;
  @Type(() => Number) @IsInt() @Min(0) @Max(1_000_000) quantity: number;
  @IsOptional() @IsBoolean() featured?: boolean;
  @IsOptional() @IsBoolean() isActive?: boolean;
  @IsOptional() @IsArray() @ArrayMaxSize(30) @ValidateNested({ each: true }) @Type(() => SpecDto) specs?: SpecDto[];
  // Produit sans prix public : bouton « Demander un devis » à la place du panier.
  @IsOptional() @IsBoolean() priceOnRequest?: boolean;
}

/** Every field optional: the list page patches price/quantity/flags only, the edit form sends everything. */
export class UpdateProductDto {
  @IsOptional() @IsString() @IsNotEmpty() @MaxLength(120) name?: string;
  @IsOptional() @IsString() @IsNotEmpty() @MaxLength(60) brand?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) categoryId?: number;
  @IsOptional() @Matches(SLUG, { message: "Adresse invalide (minuscules, chiffres et tirets)" }) @MaxLength(120) slug?: string;
  @IsOptional() @IsString() @IsNotEmpty() @MaxLength(40) reference?: string;
  @IsOptional() @IsString() @MaxLength(200) short?: string;
  @IsOptional() @IsString() @MaxLength(5000) description?: string;
  @IsOptional() @Type(() => Number) @IsNumber({ maxDecimalPlaces: 3 }) @Min(0) @Max(1_000_000) price?: number;
  // null clears the old (strikethrough) price
  @IsOptional() @ValidateIf((_, v) => v !== null) @Type(() => Number) @IsNumber({ maxDecimalPlaces: 3 }) @Min(0) @Max(1_000_000)
  oldPrice?: number | null;
  @IsOptional() @Matches(IMAGE, { message: IMAGE_MSG }) @MaxLength(500) image?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(1_000_000) quantity?: number;
  @IsOptional() @IsBoolean() featured?: boolean;
  @IsOptional() @IsBoolean() isActive?: boolean;
  @IsOptional() @IsArray() @ArrayMaxSize(30) @ValidateNested({ each: true }) @Type(() => SpecDto) specs?: SpecDto[];
  @IsOptional() @IsBoolean() priceOnRequest?: boolean;
}

export class CreateCategoryDto {
  @IsString() @IsNotEmpty() @MaxLength(80) name: string;
  @IsOptional() @Matches(SLUG, { message: "Adresse invalide (minuscules, chiffres et tirets)" }) @MaxLength(80) slug?: string;
  @IsString() @MaxLength(300) description: string;
  @IsOptional() @Matches(IMAGE, { message: IMAGE_MSG }) @MaxLength(500) image?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(1000) sortOrder?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) parentId?: number;
}

export class UpdateCategoryDto {
  @IsOptional() @IsString() @IsNotEmpty() @MaxLength(80) name?: string;
  @IsOptional() @Matches(SLUG, { message: "Adresse invalide (minuscules, chiffres et tirets)" }) @MaxLength(80) slug?: string;
  @IsOptional() @IsString() @MaxLength(300) description?: string;
  @IsOptional() @Matches(IMAGE, { message: IMAGE_MSG }) @MaxLength(500) image?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(1000) sortOrder?: number;
  // null = remonter à la racine
  @IsOptional() @ValidateIf((_, v) => v !== null) @Type(() => Number) @IsInt() @Min(1) parentId?: number | null;
}

