import { createServerFn } from "@tanstack/react-start";

export const recordSiteVisit = createServerFn({ method: "POST" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.rpc("record_visit");
  if (error) throw new Error("Nie udało się zapisać odwiedziny.");
  return { count: Number(data ?? 0) };
});
