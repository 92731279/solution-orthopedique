import { Global, Module } from "@nestjs/common";
import { PromoAdminController, PromoPublicController } from "./promo.controller";
import { PromoService } from "./promo.service";

@Global()
@Module({ providers: [PromoService], controllers: [PromoPublicController, PromoAdminController], exports: [PromoService] })
export class PromoModule {}
