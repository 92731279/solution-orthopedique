import { Body, CanActivate, Controller, Delete, ExecutionContext, Get, HttpCode, Injectable, Module, Param, ParseIntPipe, Patch, Post, Put, Req, UseGuards } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import type { Request } from "express";
import { UnauthorizedException } from "@nestjs/common";
import { AccountService } from "./account.service";
import { AddressDto, ChangePasswordDto, CustomerLoginDto, ForgotPasswordDto, ResetPasswordDto, RegisterDto, UpdateProfileDto } from "./account.dto";

type Req_ = Request & { customerId: string };

@Injectable()
export class CustomerGuard implements CanActivate {
  constructor(private readonly account: AccountService) {}
  async canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest<Req_>();
    const id = await this.account.customerIdFromHeader(req.headers.authorization);
    if (!id) throw new UnauthorizedException();
    req.customerId = id;
    return true;
  }
}

@Controller("account")
export class AccountController {
  constructor(private readonly account: AccountService) {}

  @Post("register") @HttpCode(201) @Throttle({ default: { limit: 5, ttl: 60_000 } })
  register(@Body() dto: RegisterDto) { return this.account.register(dto); }

  @Post("login") @HttpCode(200) @Throttle({ default: { limit: 5, ttl: 60_000 } })
  login(@Body() dto: CustomerLoginDto) { return this.account.login(dto.identifier, dto.password); }

  @Post("forgot") @HttpCode(200) @Throttle({ default: { limit: 3, ttl: 60_000 } })
  forgot(@Body() dto: ForgotPasswordDto) { return this.account.forgotPassword(dto.email); }

  @Post("reset") @HttpCode(200) @Throttle({ default: { limit: 5, ttl: 60_000 } })
  reset(@Body() dto: ResetPasswordDto) { return this.account.resetPassword(dto.token, dto.password); }

  @Get("me") @UseGuards(CustomerGuard)
  me(@Req() req: Req_) { return this.account.me(req.customerId); }

  @Patch("me") @UseGuards(CustomerGuard)
  update(@Req() req: Req_, @Body() dto: UpdateProfileDto) { return this.account.updateProfile(req.customerId, dto); }

  @Put("password") @UseGuards(CustomerGuard) @Throttle({ default: { limit: 5, ttl: 60_000 } })
  password(@Req() req: Req_, @Body() dto: ChangePasswordDto) { return this.account.changePassword(req.customerId, dto); }

  @Get("orders") @UseGuards(CustomerGuard)
  orders(@Req() req: Req_) { return this.account.orders(req.customerId); }

  @Post("addresses") @UseGuards(CustomerGuard)
  addAddress(@Req() req: Req_, @Body() dto: AddressDto) { return this.account.addAddress(req.customerId, dto); }

  @Patch("addresses/:id") @UseGuards(CustomerGuard)
  updateAddress(@Req() req: Req_, @Param("id", ParseIntPipe) id: number, @Body() dto: AddressDto) { return this.account.updateAddress(req.customerId, id, dto); }

  @Delete("addresses/:id") @UseGuards(CustomerGuard)
  deleteAddress(@Req() req: Req_, @Param("id", ParseIntPipe) id: number) { return this.account.deleteAddress(req.customerId, id); }
}

@Module({ providers: [AccountService, CustomerGuard], controllers: [AccountController], exports: [AccountService] })
export class AccountModule {}
