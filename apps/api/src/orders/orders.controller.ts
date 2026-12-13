import { Body, Controller, Get, Headers, Param, Post } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { AccountService } from "../account/account.service";
import { CreateOrderDto } from "./dto";
import { OrdersService } from "./orders.service";

@Controller("orders")
export class OrdersController {
  constructor(private readonly orders: OrdersService, private readonly account: AccountService) {}

  @Post()
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async create(@Body() dto: CreateOrderDto, @Headers("authorization") auth?: string) {
    // Jeton client facultatif : valide → la commande est rattachée au compte ; absent ou invalide → commande « invité ».
    return this.orders.create(dto, await this.account.customerIdFromHeader(auth));
  }

  @Get(":number")
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  get(@Param("number") number: string) {
    return this.orders.byNumber(number);
  }
}
