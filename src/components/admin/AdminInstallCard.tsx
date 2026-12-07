import { useEffect, useState } from "react";
import { Download, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

type InstallPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export function AdminInstallCard() {
  const [promptEvent, setPromptEvent] = useState<InstallPrompt | null>(null);

  useEffect(() => {
    const handler = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPrompt);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  async function install() {
    if (!promptEvent) {
      toast.info(
        "Na iPhonie wybierz Udostępnij → Dodaj do ekranu głównego. W Chrome otwórz menu przeglądarki → Dodaj do ekranu głównego.",
        { duration: 8000 },
      );
      return;
    }
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice.outcome === "accepted")
      toast.success("Aplikacja administratora została zainstalowana");
    setPromptEvent(null);
  }

  return (
    <section className="flex flex-col gap-4 rounded-3xl border border-border bg-gradient-soft p-6 shadow-soft sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-gradient-gold">
          <Smartphone className="size-5" />
        </span>
        <div>
          <h2 className="text-xl font-semibold">Aplikacja administratora</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Zainstaluj osobny panel na ekranie głównym telefonu. Zwykła strona z notatkami nie
            instaluje się jako aplikacja.
          </p>
        </div>
      </div>
      <Button onClick={install} className="shrink-0">
        <Download /> Zainstaluj aplikację
      </Button>
    </section>
  );
}
