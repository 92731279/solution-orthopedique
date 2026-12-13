import { Body, Controller, HttpCode, Injectable, Module, NotFoundException, Post } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { Transform } from "class-transformer";
import { IsEmail, IsString, Matches, MaxLength } from "class-validator";
import { PrismaService } from "../prisma/prisma.service";

export class StockAlertDto {
  @IsString() @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/) @MaxLength(120) slug: string;
  @Transform(({ value }) => (typeof value === "string" ? value.trim().toLowerCase() : value)) @IsEmail() @MaxLength(120) email: string;
}

@Injectable()
export class AlertsService {
  constructor(private readonly prisma: PrismaService) {}
  async subscribe(slug: string, email: string) {
    const p = await this.prisma.product.findFirst({ where: { slug, isActive: true }, select: { id: true } });
    if (!p) throw new NotFoundException("Produit introuvable");
    // Idempotent : une seconde demande identique ne crée pas de doublon.
    await this.prisma.stockAlert.upsert({ where: { email_productId: { email, productId: p.id } }, update: {}, create: { email, productId: p.id } });
    return { ok: true };
  }
}

@Controller("stock-alerts")
export class AlertsController {
  constructor(private readonly alerts: AlertsService) {}
  @Post() @HttpCode(200) @Throttle({ default: { limit: 10, ttl: 60_000 } })
  subscribe(@Body() dto: StockAlertDto) { return this.alerts.subscribe(dto.slug, dto.email); }
}

@Module({ providers: [AlertsService], controllers: [AlertsController] })
export class AlertsModule {}
