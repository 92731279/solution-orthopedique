import { Body, Controller, Delete, Get, Injectable, Module, NotFoundException, Param, ParseIntPipe, Patch, Post, UseGuards } from "@nestjs/common";
import { IsBoolean, IsDateString, IsIn, IsNotEmpty, IsOptional, IsString, Matches, MaxLength, ValidateIf } from "class-validator";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { PrismaService } from "../prisma/prisma.service";
import type { Announcement } from "../generated/prisma/client";

// Lien interne (/produits…) ou https : jamais javascript: ni http:.
const LINK = /^(\/[\w\-./?=&%#]*|https:\/\/[^\s]+)$/;

export class AnnouncementDto {
  @IsIn(["BANNER", "EVENT"]) kind: "BANNER" | "EVENT";
  @IsString() @IsNotEmpty() @MaxLength(120) title: string;
  @IsString() @MaxLength(600) text: string;
  @IsOptional() @ValidateIf((_, v) => v !== null && v !== "") @Matches(LINK, { message: "Lien invalide (/chemin ou https://…)" }) @MaxLength(300) linkUrl?: string | null;
  @IsOptional() @ValidateIf((_, v) => v !== null && v !== "") @IsString() @MaxLength(40) linkLabel?: string | null;
  @IsOptional() @ValidateIf((_, v) => v !== null && v !== "") @IsDateString() startsAt?: string | null;
  @IsOptional() @ValidateIf((_, v) => v !== null && v !== "") @IsDateString() endsAt?: string | null;
  @IsOptional() @IsBoolean() isActive?: boolean;
}
export class UpdateAnnouncementDto {
  @IsOptional() @IsIn(["BANNER", "EVENT"]) kind?: "BANNER" | "EVENT";
  @IsOptional() @IsString() @IsNotEmpty() @MaxLength(120) title?: string;
  @IsOptional() @IsString() @MaxLength(600) text?: string;
  @IsOptional() @ValidateIf((_, v) => v !== null && v !== "") @Matches(LINK) @MaxLength(300) linkUrl?: string | null;
  @IsOptional() @ValidateIf((_, v) => v !== null && v !== "") @IsString() @MaxLength(40) linkLabel?: string | null;
  @IsOptional() @ValidateIf((_, v) => v !== null && v !== "") @IsDateString() startsAt?: string | null;
  @IsOptional() @ValidateIf((_, v) => v !== null && v !== "") @IsDateString() endsAt?: string | null;
  @IsOptional() @IsBoolean() isActive?: boolean;
}

const toDto = (a: Announcement) => ({
  id: a.id, kind: a.kind, title: a.title, text: a.text, linkUrl: a.linkUrl, linkLabel: a.linkLabel,
  startsAt: a.startsAt?.toISOString() ?? null, endsAt: a.endsAt?.toISOString() ?? null, isActive: a.isActive,
});
const dateOrNull = (v?: string | null) => (v ? new Date(v) : null);
const clean = (d: Partial<AnnouncementDto>) => ({
  ...(d.kind !== undefined && { kind: d.kind }),
  ...(d.title !== undefined && { title: d.title.trim() }),
  ...(d.text !== undefined && { text: d.text.trim() }),
  ...(d.linkUrl !== undefined && { linkUrl: d.linkUrl || null }),
  ...(d.linkLabel !== undefined && { linkLabel: d.linkLabel || null }),
  ...(d.startsAt !== undefined && { startsAt: dateOrNull(d.startsAt) }),
  ...(d.endsAt !== undefined && { endsAt: dateOrNull(d.endsAt) }),
  ...(d.isActive !== undefined && { isActive: d.isActive }),
});

@Injectable()
export class AnnouncementsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Ce que voit le public : actives et dans leur période. */
  async current() {
    const now = new Date();
    const rows = await this.prisma.announcement.findMany({
      where: { isActive: true, AND: [{ OR: [{ startsAt: null }, { startsAt: { lte: now } }] }, { OR: [{ endsAt: null }, { endsAt: { gte: now } }] }] },
      orderBy: { createdAt: "desc" },
    });
    return rows.map(toDto);
  }
  list = async () => (await this.prisma.announcement.findMany({ orderBy: { createdAt: "desc" } })).map(toDto);
  create = async (d: AnnouncementDto) => toDto(await this.prisma.announcement.create({ data: clean(d) as never }));
  async update(id: number, d: UpdateAnnouncementDto) {
    if (!(await this.prisma.announcement.findUnique({ where: { id }, select: { id: true } }))) throw new NotFoundException("Annonce introuvable");
    return toDto(await this.prisma.announcement.update({ where: { id }, data: clean(d) }));
  }
  async remove(id: number) {
    await this.prisma.announcement.delete({ where: { id } }).catch(() => { throw new NotFoundException("Annonce introuvable"); });
    return { deleted: true };
  }
}

@Controller("announcements")
export class AnnouncementsPublicController {
  constructor(private readonly svc: AnnouncementsService) {}
  @Get() current() { return this.svc.current(); }
}

@Controller("admin/announcements")
@UseGuards(JwtAuthGuard)
export class AnnouncementsAdminController {
  constructor(private readonly svc: AnnouncementsService) {}
  @Get() list() { return this.svc.list(); }
  @Post() create(@Body() dto: AnnouncementDto) { return this.svc.create(dto); }
  @Patch(":id") update(@Param("id", ParseIntPipe) id: number, @Body() dto: UpdateAnnouncementDto) { return this.svc.update(id, dto); }
  @Delete(":id") remove(@Param("id", ParseIntPipe) id: number) { return this.svc.remove(id); }
}

@Module({ providers: [AnnouncementsService], controllers: [AnnouncementsPublicController, AnnouncementsAdminController] })
export class AnnouncementsModule {}
