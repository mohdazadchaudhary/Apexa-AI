import { describe, expect, it } from "vitest";

import { cacheKey, TtlCache } from "@/lib/cache";
import { hashResumeText } from "@/lib/cache/hash";
import { resumePath } from "@/lib/supabase/storage";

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
