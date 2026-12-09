import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Eye, Lock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { AdminLoginDialog } from "./AdminLoginDialog";

export function SiteFooter() {
  const [open, setOpen] = useState(false);
  const visits = useQuery({
    queryKey: ["site-visits"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("site_stats")
        .select("visit_count")
        .eq("id", "site")
        .single();
      if (error) throw new Error("Nie udało się wczytać liczby odwiedzin.");
      return Number(data.visit_count);
    },
  });

  return (
    <footer className="mt-20 border-t border-border bg-gradient-soft/40">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:px-6">
        <p>
          © {new Date().getFullYear()} Notatnik. Wszystkie notatki w jednym miejscu.
          <span className="mt-0.5 block sm:mt-1">(c) Krzysztof Król 2026</span>
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full bg-card/70 px-3 py-1.5 text-xs"
            aria-live="polite"
          >
            <Eye className="size-3.5" /> Odwiedzin strony:{" "}
            <strong>{visits.data?.toLocaleString("pl-PL") ?? "…"}</strong>
          </span>
          <button
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs opacity-70 transition hover:bg-secondary hover:opacity-100"
          >
            <Lock className="size-3.5" /> Panel administratora
          </button>
        </div>
      </div>
      <AdminLoginDialog open={open} onOpenChange={setOpen} />
    </footer>
  );
}
