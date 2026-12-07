import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Lock } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { verifyAdmin } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasskeyLoginButton } from "@/components/PasskeyLoginButton";

export function AdminLoginDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const verify = useServerFn(verifyAdmin);
  const navigate = useNavigate();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error: err } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (err) {
      setBusy(false);
      setError(
        err.message.includes("fetch")
          ? "Błąd połączenia. Spróbuj ponownie."
          : "Nieprawidłowy e-mail lub hasło.",
      );
      return;
    }
    try {
      const { isAdmin } = await verify();
      if (!isAdmin) {
        await supabase.auth.signOut();
        setError("To konto nie ma uprawnień administratora.");
        return;
      }
      toast.success("Zalogowano pomyślnie");
      onOpenChange(false);
      setPassword("");
      navigate({ to: "/admin" });
    } catch {
      setError("Nie udało się zweryfikować uprawnień.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl sm:max-w-md">
        <DialogHeader className="items-center text-center">
          <span className="mb-2 grid size-14 place-items-center rounded-2xl bg-gradient-gold shadow-soft">
            <Lock className="size-6" />
          </span>
          <DialogTitle className="text-2xl">Panel administratora</DialogTitle>
          <DialogDescription>Zaloguj się, aby zarządzać notatkami.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="admin-email">E-mail</Label>
            <Input
              id="admin-email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="admin-password">Hasło</Label>
            <Input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full" size="lg" disabled={busy}>
            {busy && <Loader2 className="animate-spin" />} Zaloguj się
          </Button>
        </form>
        <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" /> lub <span className="h-px flex-1 bg-border" />
        </div>
        <PasskeyLoginButton
          onSuccess={() => {
            onOpenChange(false);
            navigate({ to: "/admin" });
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
