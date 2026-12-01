import { useState } from "react";
import { Lock } from "lucide-react";
import { AdminLoginDialog } from "./AdminLoginDialog";

export function SiteFooter() {
  const [open, setOpen] = useState(false);
  return (
    <footer className="mt-20 border-t border-border bg-gradient-soft/40">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:px-6">
        <p>© {new Date().getFullYear()} Notatnik. Wszystkie notatki w jednym miejscu.</p>
        <button onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs opacity-70 transition hover:bg-secondary hover:opacity-100">
          <Lock className="size-3.5" /> Panel administratora
        </button>
      </div>
      <AdminLoginDialog open={open} onOpenChange={setOpen} />
    </footer>
  );
}
