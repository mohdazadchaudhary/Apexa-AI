import { afterEach, describe, expect, it, vi } from "vitest";

import { JobsError, searchJobs } from "@/lib/jobs/jobo";

function withKey(value: string | undefined, fn: () => Promise<void>) {
  const previous = process.env.JOBO_API_KEY;
  if (value === undefined) delete process.env.JOBO_API_KEY;
  else process.env.JOBO_API_KEY = value;
  return fn().finally(() => {
    if (previous === undefined) delete process.env.JOBO_API_KEY;
    else process.env.JOBO_API_KEY = previous;
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("searchJobs", () => {
  it("throws JOBS_NOT_CONFIGURED without a key", async () => {
    await withKey(undefined, async () => {
      await expect(searchJobs({ query: "react" })).rejects.toMatchObject({
        name: "JobsError",
        code: "JOBS_NOT_CONFIGURED",
      });
    });
  });

  it("maps the API response", async () => {
    await withKey("test-key", async () => {
      const fetchMock = vi.fn(async () =>
        new Response(
          JSON.stringify({
            jobs: [{ id: "1", title: "Dev", company: { name: "ACME" } }],
            total: 42,
            page: 2,
            page_size: 10,
            total_pages: 5,
          }),
          { status: 200 }
        )
      );
      vi.stubGlobal("fetch", fetchMock);

      const result = await searchJobs({ query: "developer", page: 2 });
      expect(result.total).toBe(42);
      expect(result.totalPages).toBe(5);
      expect(result.jobs[0]?.title).toBe("Dev");

      const callArgs = fetchMock.mock.calls[0] as unknown as [URL];
      expect(callArgs[0].searchParams.get("q")).toBe("developer");
    });
  });

  it("maps HTTP failures to JOBS_UNAVAILABLE", async () => {
    await withKey("test-key", async () => {
      vi.stubGlobal("fetch", vi.fn(async () => new Response("nope", { status: 500 })));
      await expect(searchJobs({ query: "react" })).rejects.toBeInstanceOf(JobsError);
      await expect(searchJobs({ query: "react" })).rejects.toMatchObject({
        code: "JOBS_UNAVAILABLE",
      });
    });
  });

  it("maps network errors to JOBS_UNAVAILABLE", async () => {
    await withKey("test-key", async () => {
      vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new Error("ECONNREFUSED"))));
      await expect(searchJobs({ query: "react" })).rejects.toMatchObject({
        code: "JOBS_UNAVAILABLE",
      });
    });
  });
});
