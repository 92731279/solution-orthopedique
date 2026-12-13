import { Body, Controller, HttpCode, Post } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from "class-validator";
import { MailService } from "../mail/mail.service";

export class ContactDto {
  @IsString() @IsNotEmpty() @MaxLength(80) name: string;
  @IsEmail() @MaxLength(120) email: string;
  @IsString() @IsNotEmpty() @MaxLength(120) subject: string;
  @IsString() @MinLength(10, { message: "Message trop court (10 caractères minimum)" }) @MaxLength(3000) message: string;
}

@Controller("contact")
export class ContactController {
  constructor(private readonly mail: MailService) {}

  @Post()
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async send(@Body() dto: ContactDto) {
    // Contrairement aux e-mails de commande, l'échec est visible : le visiteur doit savoir que son message n'est pas parti.
    await this.mail.contact(dto);
    return { ok: true };
  }
}
