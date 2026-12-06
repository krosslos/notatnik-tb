import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { BookOpen, FileText, RefreshCw, Search, SearchX, WifiOff } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { NoteCard } from "@/components/NoteCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { categoriesQuery, notesQuery } from "@/lib/notes";

type Search = { q?: string; cat?: string; sort?: "new" | "old" };

export const Route = createFileRoute("/")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    ...(typeof s["q"] === "string" && s["q"] ? { q: s["q"] } : {}),
    ...(typeof s["cat"] === "string" && s["cat"] ? { cat: s["cat"] } : {}),
    ...(s["sort"] === "old" ? { sort: "old" as const } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Notatnik – wszystkie notatki w jednym miejscu" },
      { name: "description", content: "Ucz się wygodniej. Przeglądaj, pobieraj i odkrywaj szkolne notatki PDF." },
      { property: "og:title", content: "Notatnik – wszystkie notatki w jednym miejscu" },
      { property: "og:description", content: "Ucz się wygodniej. Przeglądaj, pobieraj i odkrywaj szkolne notatki PDF." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function plural(n: number) {
  if (n === 1) return "notatka";
  const d = n % 10, h = n % 100;
  return d >= 2 && d <= 4 && (h < 12 || h > 14) ? "notatki" : "notatek";
}

function Index() {
  const { q = "", cat = "", sort = "new" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const notes = useQuery(notesQuery);
  const cats = useQuery(categoriesQuery);

  const set = (patch: { q?: string; cat?: string; sort?: "new" | "old" }) =>
    navigate({
      to: ".",
      search: (p) => {
        const n = { ...p, ...patch };
        return {
          ...(n.q ? { q: n.q } : {}),
          ...(n.cat ? { cat: n.cat } : {}),
          ...(n.sort === "old" ? { sort: "old" as const } : {}),
        };
      },
      replace: true,
    });

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = (notes.data ?? []).filter(
      (n) =>
        (!cat || n.category_id === cat) &&
        (!needle || n.title.toLowerCase().includes(needle) || n.description.toLowerCase().includes(needle)),
    );
    return sort === "old" ? [...list].reverse() : list;
  }, [notes.data, q, cat, sort]);

  return (
    <>
      <SiteHeader />
      <section className="bg-gradient-hero">
        <div className="mx-auto max-w-4xl px-4 pb-12 pt-16 text-center sm:pt-24">
          <span className="inline-flex animate-fade-up items-center gap-2 rounded-full border border-border bg-card/70 px-4 py-1.5 text-xs font-medium text-gold-dark shadow-soft">
            <BookOpen className="size-3.5" /> Szkolne notatki PDF
          </span>
          <h1 className="mt-6 animate-fade-up text-4xl font-bold tracking-tight sm:text-6xl">
            Wszystkie notatki <span className="bg-gradient-gold bg-clip-text text-transparent">w jednym miejscu</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl animate-fade-up text-base text-muted-foreground sm:text-lg">
            Ucz się wygodniej. Przeglądaj, pobieraj i odkrywaj materiały edukacyjne
          </p>
          <div className="relative mx-auto mt-10 max-w-2xl animate-fade-up">
            <Search className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Szukaj notatek"
              placeholder="Szukaj notatek…"
              value={q}
              onChange={(e) => set({ q: e.target.value })}
              className="h-14 rounded-2xl border-border bg-card pl-14 text-base shadow-soft"
            />
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-4 border-b border-border pb-5 md:flex-row md:items-center md:justify-between">
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
            <Chip active={!cat} onClick={() => set({ cat: "" })}>Wszystkie</Chip>
            {cats.data?.map((c) => (
              <Chip key={c.id} active={cat === c.id} onClick={() => set({ cat: c.id })}>{c.name}</Chip>
            ))}
          </div>
          <div className="flex shrink-0 items-center justify-between gap-3">
            <span className="text-sm text-muted-foreground" aria-live="polite">
              <strong className="text-foreground">{filtered.length}</strong> {plural(filtered.length)}
            </span>
            <Select value={sort} onValueChange={(v) => set({ sort: v === "old" ? "old" : "new" })}>
              <SelectTrigger className="w-44 rounded-xl bg-card" aria-label="Sortowanie"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="new">Od najnowszych</SelectItem>
                <SelectItem value="old">Od najstarszych</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="py-8">
          {notes.isPending ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }, (_, i) => <div key={i} className="h-64 animate-pulse rounded-2xl bg-secondary" />)}
            </div>
          ) : notes.isError ? (
            <Empty icon={<WifiOff className="size-8" />} title="Brak połączenia" text="Nie udało się wczytać notatek. Sprawdź połączenie z internetem.">
              <Button onClick={() => notes.refetch()}><RefreshCw /> Spróbuj ponownie</Button>
            </Empty>
          ) : notes.data.length === 0 ? (
            <Empty icon={<FileText className="size-8" />} title="Nie dodano jeszcze żadnych notatek" text="Gdy pojawią się pierwsze materiały, znajdziesz je właśnie tutaj." />
          ) : filtered.length === 0 ? (
            <Empty icon={<SearchX className="size-8" />} title="Brak wyników" text="Nie znaleziono notatek pasujących do wyszukiwania.">
              <Button variant="outline" onClick={() => set({ q: "", cat: "" })}>Wyczyść filtry</Button>
            </Empty>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((n, i) => <NoteCard key={n.id} note={n} index={i} />)}
            </div>
          )}
        </div>
      </main>
    </>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition ${active ? "border-transparent bg-gradient-gold shadow-soft" : "border-border bg-card hover:border-gold hover:bg-secondary"}`}
    >
      {children}
    </button>
  );
}

function Empty({ icon, title, text, children }: { icon: React.ReactNode; title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="mx-auto flex max-w-md animate-fade-up flex-col items-center rounded-3xl border border-dashed border-gold/50 bg-card/60 px-6 py-16 text-center">
      <span className="grid size-16 place-items-center rounded-2xl bg-gradient-soft text-gold-dark">{icon}</span>
      <h2 className="mt-5 text-xl font-semibold">{title}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{text}</p>
      {children && <div className="mt-6">{children}</div>}
    </div>
  );
}
