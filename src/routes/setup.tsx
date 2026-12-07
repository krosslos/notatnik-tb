import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { getSetupStatus, setupFirstAdmin } from "@/lib/admin.functions";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/setup")({
  head: () => ({
    meta: [
      { title: "Konfiguracja administratora – Notatnik" },
      {
        name: "description",
        content: "Jednorazowa konfiguracja jedynego konta administratora serwisu Notatnik.",
      },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Konfiguracja administratora – Notatnik" },
      {
        property: "og:description",
        content: "Bezpieczna konfiguracja konta administratora Notatnika.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Setup,
});

function Setup() {
  const status = useServerFn(getSetupStatus);
  const setup = useServerFn(setupFirstAdmin);
  const navigate = useNavigate();
  const s = useQuery({ queryKey: ["setup-status"], queryFn: () => status() });
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await setup({ data: { email: email.trim(), password: pw } });
      toast.success("Konto administratora utworzone. Zaloguj się w stopce strony.");
      navigate({ to: "/" });
    } catch {
      toast.error("Nie udało się utworzyć konta (być może administrator już istnieje).");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-3xl border border-border bg-card p-8 shadow-soft">
          <ShieldCheck className="size-10 text-gold-dark" />
          <h1 className="mt-4 text-2xl font-bold">Konfiguracja administratora</h1>
          {s.isPending ? (
            <Loader2 className="mt-6 animate-spin text-gold" />
          ) : s.data?.adminExists ? (
            <p className="mt-3 text-muted-foreground">
              Administrator został już skonfigurowany. Ta strona jest nieaktywna.
            </p>
          ) : (
            <form onSubmit={submit} className="mt-6 space-y-4">
              <p className="text-sm text-muted-foreground">
                Jednorazowo utwórz jedyne konto administratora.
              </p>
              <div className="space-y-2">
                <Label htmlFor="s-email">E-mail</Label>
                <Input
                  id="s-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="s-pw">Hasło (min. 8 znaków)</Label>
                <Input
                  id="s-pw"
                  type="password"
                  required
                  minLength={8}
                  value={pw}
                  onChange={(e) => setPw(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full" size="lg" disabled={busy}>
                {busy && <Loader2 className="animate-spin" />} Utwórz administratora
              </Button>
            </form>
          )}
        </div>
      </main>
    </>
  );
}
