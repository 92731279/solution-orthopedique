import { ExecutionContext, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { normalizePhone } from "../common/governorates";
import { AccountService, hashToken } from "./account.service";

const SECRET = "x".repeat(40);
const jwt = new JwtService({ secret: SECRET, signOptions: { expiresIn: "8h" } });
const config = { get: (k: string) => (k === "JWT_SECRET" ? SECRET : undefined) } as unknown as ConfigService;
const customer = { id: "c1", email: "a@b.tn", phone: "21620123456", firstName: "A", lastName: "B", passwordHash: "x", createdAt: new Date(), updatedAt: new Date() };
const svc = new AccountService({} as never, jwt, config, {} as never);
const ctx = (authorization: string) => ({ switchToHttp: () => ({ getRequest: () => ({ headers: { authorization } }) }) }) as unknown as ExecutionContext;

describe("customer vs admin tokens", () => {
  it("a customer token is NOT accepted by the admin guard", async () => {
    const token = await (svc as unknown as { sign: (c: typeof customer) => Promise<string> }).sign(customer);
    await expect(new JwtAuthGuard(jwt).canActivate(ctx(`Bearer ${token}`))).rejects.toBeInstanceOf(UnauthorizedException);
  });
  it("an admin token is NOT accepted as a customer", async () => {
    const adminToken = await jwt.signAsync({ sub: "a1", email: "admin@x.tn", name: "Admin" });
    expect(await svc.customerIdFromHeader(`Bearer ${adminToken}`)).toBeNull();
  });
  it("a customer token identifies the customer; garbage or missing header gives null", async () => {
    const token = await (svc as unknown as { sign: (c: typeof customer) => Promise<string> }).sign(customer);
    expect(await svc.customerIdFromHeader(`Bearer ${token}`)).toBe("c1");
    expect(await svc.customerIdFromHeader("Bearer nope")).toBeNull();
    expect(await svc.customerIdFromHeader(undefined)).toBeNull();
  });
});

describe("normalizePhone", () => {
  it.each([["20 123 456", "21620123456"], ["+216 20 123 456", "21620123456"], ["00216 20123456", "21620123456"]])("%s", (i, o) => expect(normalizePhone(i)).toBe(o));
});

describe("password reset", () => {
  const mk = (row: unknown, found = true) => {
    const calls: string[] = [];
    const prisma = {
      customer: { findUnique: async () => (found ? customer : null), update: () => { calls.push("update"); return "u"; } },
      passwordReset: { findUnique: async () => row, deleteMany: () => "d", create: (a: { data: { tokenHash: string } }) => { calls.push("create:" + a.data.tokenHash); return "c"; } },
      $transaction: async (ops: unknown[]) => ops,
    };
    const sent: string[] = [];
    const mail = { passwordReset: (_to: string, _n: string, t: string) => sent.push(t) };
    return { s: new AccountService(prisma as never, jwt, config, mail as never), calls, sent };
  };
  it("forgot: same answer for unknown e-mail, no mail sent", async () => {
    const { s, sent } = mk(null, false);
    expect(await s.forgotPassword("nobody@x.tn")).toEqual({ ok: true });
    expect(sent).toHaveLength(0);
  });
  it("forgot: mails a token and stores only its hash", async () => {
    const { s, calls, sent } = mk(null);
    await s.forgotPassword("a@b.tn");
    expect(sent).toHaveLength(1);
    expect(sent[0].length).toBeGreaterThanOrEqual(40);
    expect(calls).toContain("create:" + hashToken(sent[0]));
    expect(calls.join()).not.toContain(sent[0]);
  });
  it("reset: rejects unknown, used and expired tokens", async () => {
    const tok = "t".repeat(43);
    await expect(mk(null).s.resetPassword(tok, "newpass123")).rejects.toThrow("invalide");
    await expect(mk({ customerId: "c1", usedAt: new Date(), expiresAt: new Date(Date.now() + 1e6) }).s.resetPassword(tok, "newpass123")).rejects.toThrow("invalide");
    await expect(mk({ customerId: "c1", usedAt: null, expiresAt: new Date(Date.now() - 1) }).s.resetPassword(tok, "newpass123")).rejects.toThrow("invalide");
  });
  it("reset: valid token changes the password", async () => {
    const { s } = mk({ customerId: "c1", usedAt: null, expiresAt: new Date(Date.now() + 1e6) });
    expect(await s.resetPassword("t".repeat(43), "newpass123")).toEqual({ ok: true });
  });
});
