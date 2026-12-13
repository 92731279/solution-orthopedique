import { ProxyAwareThrottlerGuard } from "./proxy-throttler.guard";

const track = (req: object) => (ProxyAwareThrottlerGuard.prototype as any).getTracker.call({}, req) as Promise<string>;

describe("ProxyAwareThrottlerGuard.getTracker", () => {
  const OLD = process.env.INTERNAL_API_KEY;
  afterEach(() => { process.env.INTERNAL_API_KEY = OLD; });

  it("trusts the forwarded visitor IP only with the right secret key", async () => {
    process.env.INTERNAL_API_KEY = "k".repeat(32);
    expect(await track({ ip: "10.0.0.1", headers: { "x-internal-key": "k".repeat(32), "x-client-ip": "41.226.1.5" } })).toBe("41.226.1.5");
  });
  it("ignores a spoofed IP when the key is wrong or missing", async () => {
    process.env.INTERNAL_API_KEY = "k".repeat(32);
    expect(await track({ ip: "10.0.0.1", headers: { "x-internal-key": "nope", "x-client-ip": "1.2.3.4" } })).toBe("10.0.0.1");
    expect(await track({ ip: "10.0.0.1", headers: { "x-client-ip": "1.2.3.4" } })).toBe("10.0.0.1");
  });
  it("never trusts the header when no key is configured", async () => {
    delete process.env.INTERNAL_API_KEY;
    expect(await track({ ip: "10.0.0.1", headers: { "x-internal-key": "", "x-client-ip": "1.2.3.4" } })).toBe("10.0.0.1");
  });
});
