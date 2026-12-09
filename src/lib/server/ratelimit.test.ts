const redis = { value: null as unknown };
vi.mock("./redis", () => ({ getRedis: () => redis.value }));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

it("without Redis in local dev, everything is allowed", async () => {
  const { checkLimit } = await import("./ratelimit");
  expect(await checkLimit("read", "1.2.3.4")).toBe(true);
  expect(await checkLimit("share", "1.2.3.4")).toBe(true);
});

it("without Redis in production, nothing is allowed (fail closed)", async () => {
  vi.stubEnv("VERCEL_ENV", "production");
  const { checkLimit } = await import("./ratelimit");
  expect(await checkLimit("read", "1.2.3.4")).toBe(false);
  expect(await checkLimit("share", "1.2.3.4")).toBe(false);
});
