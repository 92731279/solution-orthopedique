import { ConfigService } from "@nestjs/config";
import { MailService } from "./mail.service";

const cfg = (env: Record<string, string>) => ({ get: (k: string) => env[k] }) as unknown as ConfigService;

describe("MailService via Brevo (HTTPS)", () => {
  afterEach(() => jest.restoreAllMocks());
  it("posts to the Brevo API with the key and the verified sender", async () => {
    const f = jest.spyOn(global, "fetch").mockResolvedValue(new Response("{}", { status: 201 }));
    const m = new MailService(cfg({ BREVO_API_KEY: "k", BREVO_SENDER_EMAIL: "shop@x.tn" }));
    await m.contact({ name: "Ali", email: "ali@x.tn", subject: "Hello", message: "Bonjour" });
    const [url, init] = f.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.brevo.com/v3/smtp/email");
    expect((init.headers as Record<string, string>)["api-key"]).toBe("k");
    const body = JSON.parse(String(init.body));
    expect(body.sender.email).toBe("shop@x.tn");
    expect(body.replyTo).toEqual({ name: "Ali", email: "ali@x.tn" });
  });
  it("throws on a Brevo error so the failure is logged", async () => {
    jest.spyOn(global, "fetch").mockResolvedValue(new Response("nope", { status: 401 }));
    const m = new MailService(cfg({ BREVO_API_KEY: "bad", BREVO_SENDER_EMAIL: "shop@x.tn" }));
    await expect(m.contact({ name: "A", email: "a@x.tn", subject: "S", message: "M" })).rejects.toThrow("Brevo 401");
  });
  it("does not call the network without any provider", async () => {
    const f = jest.spyOn(global, "fetch");
    await new MailService(cfg({})).contact({ name: "A", email: "a@x.tn", subject: "S", message: "M" });
    expect(f).not.toHaveBeenCalled();
  });
});
