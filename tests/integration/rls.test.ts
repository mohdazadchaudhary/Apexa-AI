import { existsSync } from "node:fs";

import { createClient } from "@supabase/supabase-js";
import { afterAll, describe, expect, it } from "vitest";

import type { Database } from "@/lib/supabase/types";

// Load local secrets when present; CI runs without them and skips this suite.
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const canRun = Boolean(url && anonKey && serviceKey);

function requireEnv(): { url: string; anonKey: string; serviceKey: string } {
  if (!url || !anonKey || !serviceKey) {
    throw new Error("Supabase env missing - suite should have been skipped.");
  }
  return { url, anonKey, serviceKey };
}

function adminClient() {
  const env = requireEnv();
  return createClient<Database>(env.url, env.serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

describe.skipIf(!canRun)("RLS on analyses (AC-09)", () => {
  const run = `rls-${Date.now()}`;
  const userIds: string[] = [];

  async function createUser(label: string) {
    const admin = adminClient();
    const email = `${run}-${label}@example.com`;
    const password = `Test-${run}-${label}`;
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (error) throw error;
    userIds.push(data.user.id);
    return { id: data.user.id, email, password };
  }

  afterAll(async () => {
    if (userIds.length === 0) return;
    const admin = adminClient();
    for (const id of userIds) await admin.auth.admin.deleteUser(id);
  });

  it(
    "user A cannot read user B's analysis",
    async () => {
      const { url, anonKey } = requireEnv();
      const userA = await createUser("a");
      const userB = await createUser("b");

      const newClient = () =>
        createClient<Database>(url, anonKey, {
          auth: { persistSession: false, autoRefreshToken: false },
        });
      const clientA = newClient();
      const clientB = newClient();

      const signInA = await clientA.auth.signInWithPassword({
        email: userA.email,
        password: userA.password,
      });
      expect(signInA.error).toBeNull();
      const signInB = await clientB.auth.signInWithPassword({
        email: userB.email,
        password: userB.password,
      });
      expect(signInB.error).toBeNull();

      const { data: inserted, error: insertError } = await clientA
        .from("analyses")
        .insert({ user_id: userA.id, target_role_id: "backend-dev" })
        .select("*")
        .single();
      expect(insertError).toBeNull();
      if (!inserted) throw new Error("insert returned no row");

      const { data: asB } = await clientB.from("analyses").select("*").eq("id", inserted.id);
      expect(asB).toEqual([]);

      const { data: asA } = await clientA.from("analyses").select("*").eq("id", inserted.id);
      expect(asA).toHaveLength(1);

      await clientA.from("analyses").delete().eq("id", inserted.id);
    },
    60_000
  );
});
