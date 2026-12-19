import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";

import {
  createAnalysis,
  deleteAnalysis,
  getAnalysis,
  updateStatus,
} from "@/lib/supabase/repositories/analyses";
import type { Database } from "@/lib/supabase/types";

interface QueryResult {
  data: unknown;
  error: { message: string; code?: string } | null;
}

type TerminalMethod = "single" | "maybeSingle" | "select" | "order";

/**
 * Minimal chainable mock of the PostgREST query builder:
 * every method keeps chaining except `terminal`, which resolves the result.
 */
function mockClient(result: QueryResult, terminal: TerminalMethod = "single") {
  const builder: Record<string, ReturnType<typeof vi.fn>> = {};
  for (const method of ["insert", "update", "delete", "select", "eq", "order"]) {
    builder[method] = vi.fn(() => builder);
  }
  builder[terminal] = vi.fn().mockResolvedValue(result);

  // Cast: the repository only touches the subset of the client mocked above.
  const client = { from: vi.fn(() => builder) } as unknown as SupabaseClient<Database>;
  return { client, builder };
}

describe("analyses repository", () => {
  it("creates an analysis row in queued status for the user", async () => {
    const row = { id: "a1", user_id: "u1", target_role_id: "backend-dev", status: "queued" };
    const { client, builder } = mockClient({ data: row, error: null });

    const result = await createAnalysis(client, { userId: "u1", targetRoleId: "backend-dev" });

    expect(result).toEqual(row);
    expect(builder.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: "u1",
        target_role_id: "backend-dev",
        status: "queued",
      })
    );
  });

  it("wraps database errors in RepositoryError", async () => {
    const { client } = mockClient({ data: null, error: { message: "boom" } });

    await expect(
      createAnalysis(client, { userId: "u1", targetRoleId: "backend-dev" })
    ).rejects.toMatchObject({ name: "RepositoryError", code: "DATABASE_ERROR", message: "boom" });
  });

  it("maps a missing row on status update to NOT_FOUND", async () => {
    const { client } = mockClient({ data: null, error: { message: "no rows", code: "PGRST116" } });

    await expect(updateStatus(client, "a1", "u1", "scoring")).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });

  it("throws NOT_FOUND when deleting an analysis that does not exist", async () => {
    const { client } = mockClient({ data: [], error: null }, "select");

    await expect(deleteAnalysis(client, "a1", "u1")).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("deletes quietly when the row existed", async () => {
    const { client } = mockClient({ data: [{ id: "a1" }], error: null }, "select");

    await expect(deleteAnalysis(client, "a1", "u1")).resolves.toBeUndefined();
  });

  it("returns null when the analysis is not found", async () => {
    const { client } = mockClient({ data: null, error: null }, "maybeSingle");

    await expect(getAnalysis(client, "a1", "u1")).resolves.toBeNull();
  });
});
