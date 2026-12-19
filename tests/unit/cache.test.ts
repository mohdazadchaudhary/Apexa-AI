import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";

import { cacheKey, TtlCache } from "@/lib/cache";
import { getCachedJson, setCachedJson } from "@/lib/cache/db-cache";
import { hashResumeText } from "@/lib/cache/hash";
import { resumePath } from "@/lib/supabase/storage";
import type { Database } from "@/lib/supabase/types";

function mockCacheClient(result: { data?: unknown; error?: unknown }) {
  const builder: Record<string, ReturnType<typeof vi.fn>> = {};
  for (const method of ["select", "eq"]) builder[method] = vi.fn(() => builder);
  builder.maybeSingle = vi.fn().mockResolvedValue(result);
  builder.upsert = vi.fn().mockResolvedValue(result);
  const client = { from: vi.fn(() => builder) } as unknown as SupabaseClient<Database>;
  return { client, builder };
}

describe("hashResumeText", () => {
  it("is deterministic and input-sensitive", () => {
    expect(hashResumeText("same text")).toBe(hashResumeText("same text"));
    expect(hashResumeText("same text")).not.toBe(hashResumeText("other text"));
    expect(hashResumeText("same text")).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe("TtlCache", () => {
  it("stores and returns values", () => {
    const cache = new TtlCache<number>();
    cache.set("a", 1);
    expect(cache.get("a")).toBe(1);
    expect(cache.get("missing")).toBeUndefined();
  });

  it("expires entries after the ttl", () => {
    const cache = new TtlCache<number>({ ttlMs: 0 });
    cache.set("a", 1);
    expect(cache.get("a")).toBeUndefined();
  });

  it("evicts the oldest entry above maxEntries", () => {
    const cache = new TtlCache<number>({ maxEntries: 2 });
    cache.set("a", 1);
    cache.set("b", 2);
    cache.set("c", 3);
    expect(cache.get("a")).toBeUndefined();
    expect(cache.get("c")).toBe(3);
  });

  it("builds a key from resume hash and role", () => {
    expect(cacheKey("abc", "backend-dev")).toBe("abc:backend-dev");
  });
});

describe("resumePath", () => {
  it("keeps the supported extension and scopes to the user", () => {
    expect(resumePath("u1", "a1", "My Resume.PDF")).toBe("u1/a1.pdf");
    expect(resumePath("u1", "a1", "resume.docx")).toBe("u1/a1.docx");
  });
});

describe("durable LLM cache", () => {
  it("returns a fresh cached value", async () => {
    const { client } = mockCacheClient({
      data: { value: { ok: 1 }, expires_at: new Date(Date.now() + 60_000).toISOString() },
      error: null,
    });
    await expect(getCachedJson(client, "u1", "k")).resolves.toEqual({ ok: 1 });
  });

  it("ignores expired entries", async () => {
    const { client } = mockCacheClient({
      data: { value: { ok: 1 }, expires_at: new Date(Date.now() - 1_000).toISOString() },
      error: null,
    });
    await expect(getCachedJson(client, "u1", "k")).resolves.toBeNull();
  });

  it("returns null on a database error instead of throwing", async () => {
    const { client } = mockCacheClient({ data: null, error: { message: "boom" } });
    await expect(getCachedJson(client, "u1", "k")).resolves.toBeNull();
  });

  it("stores values with a future expiry", async () => {
    const { client, builder } = mockCacheClient({ data: null, error: null });
    await setCachedJson(client, "u1", "k", { ok: 1 }, 60_000);
    const payload = (builder.upsert.mock.calls[0] as [Record<string, unknown>])[0];
    expect(payload.user_id).toBe("u1");
    expect(payload.key).toBe("k");
    expect(new Date(String(payload.expires_at)).getTime()).toBeGreaterThan(Date.now());
  });

  it("swallows write failures", async () => {
    const { client, builder } = mockCacheClient({ data: null, error: null });
    builder.upsert = vi.fn().mockRejectedValue(new Error("db down"));
    await expect(setCachedJson(client, "u1", "k", { ok: 1 })).resolves.toBeUndefined();
  });
});
