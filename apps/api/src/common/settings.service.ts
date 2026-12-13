import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { ShopSettings } from "./pricing";

@Injectable()
export class SettingsService {
  constructor(private readonly config: ConfigService) {}
  get(): ShopSettings {
    return {
      deliveryFee: Number(this.config.get("DELIVERY_FEE") ?? 8),
      freeDeliveryFrom: Number(this.config.get("FREE_DELIVERY_FROM") ?? 300),
    };
  }
}
