import { Transform, Type } from "class-transformer";
import {
  ArrayMaxSize, ArrayMinSize, Equals, IsArray, IsEmail, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Matches, Max, MaxLength, Min,
  ValidateIf, ValidateNested,
} from "class-validator";

export class OrderItemDto {
  @IsString() @IsNotEmpty() @MaxLength(120) slug: string;
  @IsInt() @Min(1) @Max(99) quantity: number;
}

export class CreateOrderDto {
  @IsString() @IsNotEmpty() @MaxLength(60) firstName: string;
  @IsString() @IsNotEmpty() @MaxLength(60) lastName: string;
  @Matches(/^[+\d][\d\s().-]{6,19}$/, { message: "Numéro de téléphone invalide" }) phone: string;
  @IsEmail() @MaxLength(120) email: string;

  @IsOptional() @Transform(({ value }) => (typeof value === "string" ? value.trim().toUpperCase() || undefined : value)) @IsString() @MaxLength(30) promoCode?: string;

  @IsIn(["DELIVERY", "PICKUP"]) fulfillment: "DELIVERY" | "PICKUP";

  @ValidateIf((o: CreateOrderDto) => o.fulfillment === "DELIVERY")
  @IsString() @IsNotEmpty() @MaxLength(200) address?: string;
  @ValidateIf((o: CreateOrderDto) => o.fulfillment === "DELIVERY")
  @IsString() @IsNotEmpty() @MaxLength(80) city?: string;
  @ValidateIf((o: CreateOrderDto) => o.fulfillment === "DELIVERY")
  @IsString() @IsNotEmpty() @MaxLength(10) postalCode?: string;

  // Case CGV : validée côté serveur, pas seulement dans le navigateur.
  @Equals(true, { message: "Veuillez accepter les conditions générales de vente" }) acceptTerms: boolean;

  @IsArray() @ArrayMinSize(1) @ArrayMaxSize(50)
  @ValidateNested({ each: true }) @Type(() => OrderItemDto)
  items: OrderItemDto[];
}
