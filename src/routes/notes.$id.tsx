import { createFileRoute, Link } from "@tanstack/react-router";
import { ClientOnly } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { lazy, Suspense, useState } from "react";
import { ArrowLeft, Calendar, Download, FileStack, FileText, HardDrive, Loader2, Share2 } from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { downloadNote, fileUrlQuery, formatDate, formatSize, noteQuery } from "@/lib/notes";

const PdfViewer = lazy(() => import("@/components/PdfViewer"));

export const Route = createFileRoute("/notes/$id")({
  head: () => ({
    meta: [
      { title: "Notatka – Notatnik" },
      { name: "description", content: "Podgląd i pobieranie szkolnej notatki PDF w serwisie Notatnik." },
      { property: "og:title", content: "Notatka – Notatnik" },
      { property: "og:description", content: "Podgląd i pobieranie szkolnej notatki PDF w serwisie Notatnik." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NotePage,
});

function ViewerFallback() {
  return (
    <div className="grid h-[70vh] place-items-center rounded-2xl border border-border bg-card shadow-soft lg:h-[calc(100vh-8rem)]">
      <Loader2 className="size-8 animate-spin text-gold" />
    </div>
  );
}

function NotePage() {
  const { id } = Route.useParams();
  const note = useQuery(noteQuery(id));
  const url = useQuery({ ...fileUrlQuery(note.data?.file_path ?? ""), enabled: !!note.data });
  const [pages, setPages] = useState<number | null>(null);

  const download = () => note.data && downloadNote(note.data).catch((e: Error) => toast.error(e.message));
  const share = async () => {
    const link = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: note.data?.title ?? "Notatka", url: link }).catch(() => {});
    } else {
      await navigator.clipboard.writeText(link);
      toast.success("Link skopiowany do schowka");
    }
  };

  const back = (
    <Button asChild variant="ghost" size="sm">
      <Link to="/" search={{ q: "", cat: "", sort: "new" }}><ArrowLeft /> Wróć do notatek</Link>
    </Button>
  );

  if (note.isPending) return (<><SiteHeader>{back}</SiteHeader><div className="grid h-[60vh] place-items-center"><Loader2 className="size-8 animate-spin text-gold" /></div></>);

  if (note.isError || !note.data) {
    return (
      <>
        <SiteHeader>{back}</SiteHeader>
        <div className="mx-auto max-w-md px-4 py-24 text-center">
          <FileText className="mx-auto size-10 text-gold-dark" />
          <h1 className="mt-4 text-2xl font-semibold">{note.isError ? "Błąd połączenia" : "Nie znaleziono notatki"}</h1>
          <p className="mt-2 text-muted-foreground">{note.isError ? "Nie udało się wczytać notatki. Spróbuj ponownie." : "Ta notatka mogła zostać usunięta."}</p>
          <div className="mt-6">{note.isError ? <Button onClick={() => note.refetch()}>Spróbuj ponownie</Button> : back}</div>
        </div>
      </>
    );
  }
  const n = note.data;

  return (
    <>
      <SiteHeader>{back}</SiteHeader>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
        <div className="grid gap-6 lg:grid-cols-[3fr_2fr] lg:gap-8">
          <div className="min-w-0">
            {url.data ? (
              <ClientOnly fallback={<ViewerFallback />}>
                <Suspense fallback={<ViewerFallback />}>
                  <PdfViewer url={url.data} onPages={setPages} onDownload={download} />
                </Suspense>
              </ClientOnly>
            ) : url.isError ? (
              <div className="grid h-64 place-items-center rounded-2xl border border-border bg-card text-sm text-muted-foreground">Nie udało się wczytać pliku PDF.</div>
            ) : (
              <ViewerFallback />
            )}
          </div>
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="animate-fade-up rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8">
              <span className="inline-block rounded-full bg-gradient-soft px-3 py-1 text-xs font-semibold text-gold-dark">{n.categories?.name ?? "Inne"}</span>
              <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{n.title}</h1>
              <p className="mt-4 whitespace-pre-line text-muted-foreground">{n.description || "Brak opisu."}</p>
              <dl className="mt-6 grid grid-cols-1 gap-3 border-t border-border pt-6 text-sm sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                <Meta icon={<Calendar className="size-4" />} label="Data publikacji" value={formatDate(n.created_at)} />
                <Meta icon={<HardDrive className="size-4" />} label="Rozmiar pliku" value={formatSize(n.file_size)} />
                <Meta icon={<FileStack className="size-4" />} label="Liczba stron" value={pages === null ? "…" : String(pages)} />
              </dl>
              <Button size="lg" className="mt-8 h-14 w-full text-base" onClick={download}><Download /> Pobierz PDF</Button>
              <Button variant="outline" className="mt-3 w-full" onClick={share}><Share2 /> Udostępnij link</Button>
            </div>
          </aside>
        </div>
      </main>
    </>
  );
}

function Meta({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-secondary/60 p-3">
      <span className="text-gold-dark">{icon}</span>
      <div><dt className="text-xs text-muted-foreground">{label}</dt><dd className="font-medium">{value}</dd></div>
    </div>
  );
}
