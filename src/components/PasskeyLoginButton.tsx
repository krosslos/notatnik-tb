import { useState } from "react";
import type { PublicKeyCredentialRequestOptionsJSON } from "@simplewebauthn/browser";
import { useServerFn } from "@tanstack/react-start";
import { Fingerprint, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import {
  finishPasskeyAuthentication,
  getPasskeyAuthenticationOptions,
} from "@/lib/passkeys.functions";
import { Button } from "@/components/ui/button";

export function PasskeyLoginButton({ onSuccess }: { onSuccess: () => void }) {
  const [busy, setBusy] = useState(false);
  const getOptions = useServerFn(getPasskeyAuthenticationOptions);
  const finish = useServerFn(finishPasskeyAuthentication);

  async function login() {
    setBusy(true);
    try {
      const options = (await getOptions()) as PublicKeyCredentialRequestOptionsJSON | null;
      if (!options)
        throw new Error("Najpierw dodaj odcisk palca w panelu administratora na tym telefonie.");
      const { startAuthentication } = await import("@simplewebauthn/browser");
      const response = await startAuthentication({ optionsJSON: options });
      const { tokenHash } = await finish({ data: { response } });
      const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: "magiclink" });
      if (error) throw new Error("Nie udało się otworzyć sesji administratora.");
      toast.success("Zalogowano odciskiem palca");
      onSuccess();
    } catch (error) {
      const message =
        error instanceof Error && error.name === "NotAllowedError"
          ? "Logowanie odciskiem zostało anulowane."
          : error instanceof Error
            ? error.message
            : "Nie udało się zalogować odciskiem palca.";
      toast.error(message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="w-full"
      size="lg"
      disabled={busy}
      onClick={login}
    >
      {busy ? <Loader2 className="animate-spin" /> : <Fingerprint />} Zaloguj odciskiem palca
    </Button>
  );
}
