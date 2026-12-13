import { Transform, Type } from "class-transformer";
import { IsBoolean, IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from "class-validator";

const bool = ({ value }: { value: unknown }) => value === true || value === "true" || value === "1";

export class ProductQueryDto {
  @IsOptional() @IsString() @MaxLength(100) q?: string;
  @IsOptional() @IsString() @MaxLength(60) category?: string;
  @IsOptional() @IsString() @MaxLength(60) brand?: string;
  @IsOptional() @IsIn(["pertinence", "prix-asc", "prix-desc", "note"]) sort?: string;
  @IsOptional() @Transform(bool) @IsBoolean() inStock?: boolean;
  @IsOptional() @Transform(bool) @IsBoolean() featured?: boolean;
  // Comma-separated product slugs (used by the cart to refresh prices)
  @IsOptional() @IsString() @MaxLength(4000) slugs?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) limit?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(100000) skip?: number;
}
