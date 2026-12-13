import { Transform } from "class-transformer";
import { IsBoolean, IsEmail, IsIn, IsOptional, IsString, Matches, MaxLength, MinLength } from "class-validator";
import { GOVERNORATES } from "../common/governorates";

const lower = ({ value }: { value: unknown }) => (typeof value === "string" ? value.trim().toLowerCase() : value);
const trim = ({ value }: { value: unknown }) => (typeof value === "string" ? value.trim() : value);
const PHONE = /^[+\d][\d\s().-]{6,19}$/;
const PASSWORD_MSG = "Le mot de passe doit contenir au moins 8 caractères";

export class RegisterDto {
  @Transform(trim) @IsString() @MinLength(1) @MaxLength(60) firstName: string;
  @Transform(trim) @IsString() @MinLength(1) @MaxLength(60) lastName: string;
  @Transform(lower) @IsEmail() @MaxLength(120) email: string;
  @Matches(PHONE, { message: "Numéro de téléphone invalide" }) phone: string;
  @IsString() @MinLength(8, { message: PASSWORD_MSG }) @MaxLength(100) password: string;
}

export class CustomerLoginDto {
  // E-mail ou téléphone.
  @Transform(trim) @IsString() @MinLength(3) @MaxLength(120) identifier: string;
  @IsString() @MinLength(1) @MaxLength(100) password: string;
}

export class UpdateProfileDto {
  @IsOptional() @Transform(trim) @IsString() @MinLength(1) @MaxLength(60) firstName?: string;
  @IsOptional() @Transform(trim) @IsString() @MinLength(1) @MaxLength(60) lastName?: string;
  @IsOptional() @Matches(PHONE, { message: "Numéro de téléphone invalide" }) phone?: string;
}

export class ChangePasswordDto {
  @IsString() @MinLength(1) @MaxLength(100) current: string;
  @IsString() @MinLength(8, { message: PASSWORD_MSG }) @MaxLength(100) next: string;
}

export class AddressDto {
  @Transform(trim) @IsString() @MinLength(1) @MaxLength(40) label: string;
  @IsIn(GOVERNORATES as unknown as string[], { message: "Gouvernorat invalide" }) governorate: string;
  @Transform(trim) @IsString() @MinLength(1) @MaxLength(80) city: string;
  @Transform(trim) @IsString() @MinLength(3) @MaxLength(200) address: string;
  @Matches(/^\d{4}$/, { message: "Code postal : 4 chiffres" }) postalCode: string;
  @IsOptional() @IsBoolean() isDefault?: boolean;
}

export class ForgotPasswordDto {
  @Transform(lower) @IsEmail() @MaxLength(120) email: string;
}

export class ResetPasswordDto {
  @IsString() @MinLength(20) @MaxLength(200) token: string;
  @IsString() @MinLength(8, { message: PASSWORD_MSG }) @MaxLength(100) password: string;
}
