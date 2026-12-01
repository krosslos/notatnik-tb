import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { adminExists, createFirstAdmin } from "./admin.server";

export const getSetupStatus = createServerFn({ method: "GET" }).handler(async () => ({
  adminExists: await adminExists(),
}));

export const setupFirstAdmin = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ email: z.string().email().max(255), password: z.string().min(8).max(72) }).parse(d))
  .handler(async ({ data }) => createFirstAdmin(data.email, data.password));

export const verifyAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (error) throw new Error("Błąd weryfikacji.");
    return { isAdmin: data === true };
  });
