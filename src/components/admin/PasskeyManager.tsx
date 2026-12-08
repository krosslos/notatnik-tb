import { useState } from "react";
import type { PublicKeyCredentialCreationOptionsJSON } from "@simplewebauthn/browser";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Fingerprint, Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  deleteAdminPasskey,
  finishPasskeyRegistration,
  getAdminPasskeys,
  getPasskeyRegistrationOptions,
} from "@/lib/passkeys.functions";
import { Button } from "@/components/ui/button";

export function PasskeyManager() {
  const queryClient = useQueryClient();
  const getOptions = useServerFn(getPasskeyRegistrationOptions);
  const finish = useServerFn(finishPasskeyRegistration);
  const remove = useServerFn(deleteAdminPasskey);
  const [busy, setBusy] = useState(false);
  const passkeys = useQuery({ queryKey: ["admin-passkeys"], queryFn: () => getAdminPasskeys() });

  async function addPasskey() {
    setBusy(true);
    try {
      if (!window.isSecureContext)
        throw new Error(
          "Odcisk palca wymaga opublikowanej strony z bezpiecznym połączeniem HTTPS.",
        );
      const optionsJSON = (await getOptions()) as PublicKeyCredentialCreationOptionsJSON;
      const { startRegistration } = await import("@simplewebauthn/browser");
      const response = await startRegistration({ optionsJSON });
      await finish({ data: { response } });
      toast.success("Odcisk palca został zapisany na tym urządzeniu");
      await queryClient.invalidateQueries({ queryKey: ["admin-passkeys"] });
    } catch (error) {
      const message =
        error instanceof Error && error.name === "NotAllowedError"
          ? "Dodawanie odcisku zostało anulowane."
          : error instanceof Error
            ? error.message
            : "Nie udało się dodać odcisku palca.";
      toast.error(message);
    } finally {
      setBusy(false);
    }
  }

  async function deletePasskey(id: string) {
    try {
      await remove({ data: { id } });
      toast.success("Klucz dostępu został usunięty");
      await queryClient.invalidateQueries({ queryKey: ["admin-passkeys"] });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Nie udało się usunąć klucza.");
    }
  }

  return (
    <section className="rounded-3xl border border-border bg-card p-6 shadow-soft">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-semibold">
            <Fingerprint className="size-5 text-gold-dark" /> Logowanie odciskiem palca
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Dodaj ten telefon, aby logować się bez wpisywania hasła. Telefon może też poprosić o PIN
            lub wzór.
          </p>
        </div>
        <Button onClick={addPasskey} disabled={busy} className="shrink-0">
          {busy ? <Loader2 className="animate-spin" /> : <Plus />} Dodaj ten telefon
        </Button>
      </div>
      {passkeys.isPending ? (
        <Loader2 className="mt-5 size-5 animate-spin text-gold" />
      ) : passkeys.data && passkeys.data.length > 0 ? (
        <ul className="mt-5 space-y-2">
          {passkeys.data.map((passkey, index) => (
            <li
              key={passkey.id}
              className="flex items-center justify-between gap-3 rounded-xl bg-secondary/60 px-4 py-3"
            >
              <div>
                <p className="text-sm font-medium">Telefon / klucz {index + 1}</p>
                <p className="text-xs text-muted-foreground">
                  Dodano {new Date(passkey.created_at).toLocaleDateString("pl-PL")}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Usuń klucz ${index + 1}`}
                className="text-destructive hover:text-destructive"
                onClick={() => deletePasskey(passkey.id)}
              >
                <Trash2 />
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-5 text-sm text-muted-foreground">
          Na tym koncie nie ma jeszcze zapisanych kluczy dostępu.
        </p>
      )}
    </section>
  );
}
