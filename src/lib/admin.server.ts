import { supabaseAdmin } from "@/integrations/supabase/client.server";

export async function adminExists() {
  const { count, error } = await supabaseAdmin
    .from("user_roles").select("id", { count: "exact", head: true }).eq("role", "admin");
  if (error) throw new Error("Błąd serwera.");
  return (count ?? 0) > 0;
}

export async function createFirstAdmin(email: string, password: string) {
  if (await adminExists()) throw new Error("Administrator już istnieje.");
  const { data, error } = await supabaseAdmin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error || !data.user) throw new Error("Nie udało się utworzyć konta.");
  const { error: roleErr } = await supabaseAdmin.from("user_roles").insert({ user_id: data.user.id, role: "admin" });
  if (roleErr) throw new Error("Nie udało się nadać uprawnień.");
  return { ok: true };
}
