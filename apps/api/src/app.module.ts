import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { JwtModule } from "@nestjs/jwt";
import { APP_GUARD } from "@nestjs/core";
import { ThrottlerModule } from "@nestjs/throttler";
import { PrismaModule } from "./prisma/prisma.module";
import { MailModule } from "./mail/mail.module";
import { SettingsService } from "./common/settings.service";
import { CatalogController } from "./catalog/catalog.controller";
import { CatalogService } from "./catalog/catalog.service";
import { OrdersController } from "./orders/orders.controller";
import { OrdersService } from "./orders/orders.service";
import { AccountModule } from "./account/account.module";
import { PromoModule } from "./promo/promo.module";
import { AnnouncementsModule } from "./announcements/announcements.module";
import { AlertsModule } from "./alerts/alerts.module";
import { HealthController } from "./health/health.controller";
import { ProxyAwareThrottlerGuard } from "./common/proxy-throttler.guard";
import { ContactController } from "./contact/contact.controller";
import { AuthController } from "./auth/auth.controller";
import { AuthService } from "./auth/auth.service";
import { JwtAuthGuard } from "./auth/jwt-auth.guard";
import { AdminController } from "./admin/admin.controller";
import { AdminService } from "./admin/admin.service";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),
    PrismaModule,
    PromoModule,
    AccountModule,
    AnnouncementsModule,
    AlertsModule,
    MailModule,
    JwtModule.registerAsync({
      global: true,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const secret = config.get<string>("JWT_SECRET");
        if (!secret || secret.length < 32) throw new Error("JWT_SECRET must be set and at least 32 characters long");
        return { secret, signOptions: { expiresIn: config.get("JWT_EXPIRES_IN") ?? "8h" } };
      },
    }),
  ],
  controllers: [HealthController, CatalogController, OrdersController, ContactController, AuthController, AdminController],
  providers: [
    SettingsService, CatalogService, OrdersService, AuthService, AdminService, JwtAuthGuard,
    { provide: APP_GUARD, useClass: ProxyAwareThrottlerGuard },
  ],
})
export class AppModule {}
