import { BadRequestException, ConflictException, Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcryptjs";
import { createHash, randomBytes } from "node:crypto";
import { MailService } from "../mail/mail.service";
import { PrismaService } from "../prisma/prisma.service";
import { orderInclude, toOrderDto } from "../common/serializers";
import { normalizePhone } from "../common/governorates";
import type { Customer, CustomerAddress } from "../generated/prisma/client";
import type { AddressDto, ChangePasswordDto, RegisterDto, UpdateProfileDto } from "./account.dto";

const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 12);
const MAX_ADDRESSES = 10;
const RESET_TTL_MS = 60 * 60 * 1000;
export const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");

export const toCustomerDto = (c: Customer) => ({ id: c.id, email: c.email, phone: c.phone, firstName: c.firstName, lastName: c.lastName });
const toAddressDto = (a: CustomerAddress) => ({
  id: a.id, label: a.label, governorate: a.governorate, city: a.city, address: a.address, postalCode: a.postalCode, isDefault: a.isDefault,
});
const isUnique = (e: unknown) => (e as { code?: string }).code === "P2002";

@Injectable()
export class AccountService {
  /** Secret distinct de celui de l'admin : un jeton client ne peut JAMAIS passer pour un jeton administrateur (et inversement). */
  private readonly secret: string;

  constructor(private readonly prisma: PrismaService, private readonly jwt: JwtService, config: ConfigService, private readonly mail: MailService) {
    this.secret = `${config.get<string>("JWT_SECRET")}::customer`;
  }

  private sign(c: Customer) {
    return this.jwt.signAsync({ sub: c.id, kind: "customer" }, { secret: this.secret, expiresIn: "30d" });
  }

  /** Renvoie l'identifiant client si le jeton est valide, sinon null (utilisé pour rattacher une commande, jamais bloquant). */
  async customerIdFromHeader(header?: string): Promise<string | null> {
    const [type, token] = header?.split(" ") ?? [];
    if (type !== "Bearer" || !token) return null;
    try {
      const p = await this.jwt.verifyAsync<{ sub: string; kind: string }>(token, { secret: this.secret });
      return p.kind === "customer" ? p.sub : null;
    } catch { return null; }
  }

  async register(dto: RegisterDto) {
    const phone = normalizePhone(dto.phone);
    if (phone.length < 8 || phone.length > 15) throw new BadRequestException("Numéro de téléphone invalide");
    try {
      const c = await this.prisma.customer.create({
        data: { email: dto.email, phone, firstName: dto.firstName, lastName: dto.lastName, passwordHash: await bcrypt.hash(dto.password, 12) },
      });
      return { accessToken: await this.sign(c), customer: toCustomerDto(c) };
    } catch (e) {
      if (isUnique(e)) throw new ConflictException("Un compte existe déjà avec cet e-mail ou ce téléphone");
      throw e;
    }
  }

  async login(identifier: string, password: string) {
    const where = identifier.includes("@") ? { email: identifier.toLowerCase() } : { phone: normalizePhone(identifier) };
    const c = await this.prisma.customer.findUnique({ where });
    const ok = await bcrypt.compare(password, c?.passwordHash ?? DUMMY_HASH);
    if (!c || !ok) throw new UnauthorizedException("Identifiants invalides");
    return { accessToken: await this.sign(c), customer: toCustomerDto(c) };
  }

  async me(id: string) {
    const c = await this.prisma.customer.findUnique({ where: { id }, include: { addresses: { orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }] } } });
    if (!c) throw new UnauthorizedException();
    return { ...toCustomerDto(c), addresses: c.addresses.map(toAddressDto) };
  }

  async updateProfile(id: string, dto: UpdateProfileDto) {
    try {
      const c = await this.prisma.customer.update({
        where: { id },
        data: { ...(dto.firstName && { firstName: dto.firstName }), ...(dto.lastName && { lastName: dto.lastName }), ...(dto.phone && { phone: normalizePhone(dto.phone) }) },
      });
      return toCustomerDto(c);
    } catch (e) {
      if (isUnique(e)) throw new ConflictException("Ce téléphone est déjà utilisé par un autre compte");
      throw e;
    }
  }

  async changePassword(id: string, dto: ChangePasswordDto) {
    const c = await this.prisma.customer.findUnique({ where: { id } });
    if (!c || !(await bcrypt.compare(dto.current, c.passwordHash))) throw new BadRequestException("Mot de passe actuel incorrect");
    await this.prisma.customer.update({ where: { id }, data: { passwordHash: await bcrypt.hash(dto.next, 12) } });
    return { ok: true };
  }

  /** Répond toujours pareil : on ne révèle jamais si un e-mail a un compte. */
  async forgotPassword(email: string) {
    const c = await this.prisma.customer.findUnique({ where: { email } });
    if (c) {
      const token = randomBytes(32).toString("base64url");
      await this.prisma.$transaction([
        this.prisma.passwordReset.deleteMany({ where: { customerId: c.id } }),
        this.prisma.passwordReset.create({ data: { customerId: c.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + RESET_TTL_MS) } }),
      ]);
      this.mail.passwordReset(c.email, c.firstName, token);
    }
    return { ok: true };
  }

  async resetPassword(token: string, password: string) {
    const r = await this.prisma.passwordReset.findUnique({ where: { tokenHash: hashToken(token) } });
    if (!r || r.usedAt || r.expiresAt.getTime() < Date.now()) throw new BadRequestException("Lien invalide ou expiré");
    const passwordHash = await bcrypt.hash(password, 12);
    await this.prisma.$transaction([
      this.prisma.customer.update({ where: { id: r.customerId }, data: { passwordHash } }),
      this.prisma.passwordReset.deleteMany({ where: { customerId: r.customerId } }),
    ]);
    return { ok: true };
  }

  async addAddress(customerId: string, dto: AddressDto) {
    const count = await this.prisma.customerAddress.count({ where: { customerId } });
    if (count >= MAX_ADDRESSES) throw new BadRequestException(`Maximum ${MAX_ADDRESSES} adresses`);
    const makeDefault = dto.isDefault || count === 0;
    const a = await this.prisma.$transaction(async (tx) => {
      if (makeDefault) await tx.customerAddress.updateMany({ where: { customerId }, data: { isDefault: false } });
      return tx.customerAddress.create({ data: { customerId, label: dto.label, governorate: dto.governorate, city: dto.city, address: dto.address, postalCode: dto.postalCode, isDefault: makeDefault } });
    });
    return toAddressDto(a);
  }

  async updateAddress(customerId: string, id: number, dto: AddressDto) {
    // La condition customerId empêche de modifier l'adresse d'un autre client en devinant son numéro.
    const existing = await this.prisma.customerAddress.findFirst({ where: { id, customerId } });
    if (!existing) throw new NotFoundException("Adresse introuvable");
    const a = await this.prisma.$transaction(async (tx) => {
      if (dto.isDefault) await tx.customerAddress.updateMany({ where: { customerId }, data: { isDefault: false } });
      return tx.customerAddress.update({ where: { id }, data: { label: dto.label, governorate: dto.governorate, city: dto.city, address: dto.address, postalCode: dto.postalCode, ...(dto.isDefault && { isDefault: true }) } });
    });
    return toAddressDto(a);
  }

  async deleteAddress(customerId: string, id: number) {
    const existing = await this.prisma.customerAddress.findFirst({ where: { id, customerId } });
    if (!existing) throw new NotFoundException("Adresse introuvable");
    await this.prisma.customerAddress.delete({ where: { id } });
    if (existing.isDefault) {
      const next = await this.prisma.customerAddress.findFirst({ where: { customerId }, orderBy: { createdAt: "asc" } });
      if (next) await this.prisma.customerAddress.update({ where: { id: next.id }, data: { isDefault: true } });
    }
    return { deleted: true };
  }

  async orders(customerId: string) {
    const rows = await this.prisma.order.findMany({ where: { customerId }, include: orderInclude, orderBy: { createdAt: "desc" }, take: 100 });
    return rows.map(toOrderDto);
  }
}
