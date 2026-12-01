import { useCallback, useEffect, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { ChevronLeft, ChevronRight, Download, Expand, Loader2, Minimize, MoveHorizontal, TriangleAlert, ZoomIn, ZoomOut } from "lucide-react";
import { Button } from "@/components/ui/button";

pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();

type Props = { url: string; onPages?: (n: number) => void; onDownload?: () => void };

export default function PdfViewer({ url, onPages, onDownload }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [numPages, setNumPages] = useState(0);
  const [width, setWidth] = useState(600);
  const [zoom, setZoom] = useState(1);
  const [current, setCurrent] = useState(1);
  const [full, setFull] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(Math.max(200, el.clientWidth - 32)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!numPages || !scrollRef.current) return;
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (vis) setCurrent(Number((vis.target as HTMLElement).dataset["page"]));
      },
      { root: scrollRef.current, threshold: [0.25, 0.5, 0.75] },
    );
    pageRefs.current.forEach((p) => p && io.observe(p));
    return () => io.disconnect();
  }, [numPages, zoom, width]);

  useEffect(() => {
    const onFs = () => { if (!document.fullscreenElement) setFull(false); };
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  const toggleFull = useCallback(async () => {
    const el = wrapRef.current;
    if (!el) return;
    if (full) {
      if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
      setFull(false);
    } else {
      if (el.requestFullscreen) await el.requestFullscreen().catch(() => {});
      setFull(true);
    }
  }, [full]);

  const goTo = (n: number) => {
    const p = Math.min(Math.max(1, n), numPages);
    pageRefs.current[p - 1]?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div
      ref={wrapRef}
      className={`flex flex-col overflow-hidden border border-border bg-card shadow-soft ${full ? "fixed inset-0 z-50 rounded-none" : "h-[70vh] rounded-2xl lg:h-[calc(100vh-8rem)]"}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-gradient-soft px-3 py-2">
        <div className="flex items-center gap-1">
          <Button size="icon" variant="ghost" aria-label="Poprzednia strona" disabled={current <= 1} onClick={() => goTo(current - 1)}><ChevronLeft /></Button>
          <span className="min-w-20 text-center text-sm font-medium tabular-nums">{numPages ? `${current} / ${numPages}` : "– / –"}</span>
          <Button size="icon" variant="ghost" aria-label="Następna strona" disabled={current >= numPages} onClick={() => goTo(current + 1)}><ChevronRight /></Button>
        </div>
        <div className="flex items-center gap-1">
          <Button size="icon" variant="ghost" aria-label="Pomniejsz" onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.25).toFixed(2)))}><ZoomOut /></Button>
          <span className="w-12 text-center text-sm tabular-nums">{Math.round(zoom * 100)}%</span>
          <Button size="icon" variant="ghost" aria-label="Powiększ" onClick={() => setZoom((z) => Math.min(3, +(z + 0.25).toFixed(2)))}><ZoomIn /></Button>
          <Button size="icon" variant="ghost" aria-label="Dopasuj do szerokości" onClick={() => setZoom(1)}><MoveHorizontal /></Button>
          <Button size="icon" variant="ghost" aria-label={full ? "Zamknij pełny ekran" : "Pełny ekran"} onClick={toggleFull}>{full ? <Minimize /> : <Expand />}</Button>
          {onDownload && <Button size="icon" variant="ghost" aria-label="Pobierz" onClick={onDownload}><Download /></Button>}
        </div>
      </div>
      <div ref={scrollRef} className="flex-1 overflow-auto bg-muted/60 p-4">
        {failed ? (
          <ErrorBox />
        ) : (
          <Document
            file={url}
            onLoadSuccess={({ numPages: n }) => { setNumPages(n); onPages?.(n); }}
            onLoadError={() => setFailed(true)}
            loading={<Loading />}
            error={<ErrorBox />}
            className="flex flex-col items-center gap-4"
          >
            {Array.from({ length: numPages }, (_, i) => (
              <div key={i} data-page={i + 1} ref={(el) => { pageRefs.current[i] = el; }} className="overflow-hidden rounded-lg bg-card shadow-soft">
                <Page pageNumber={i + 1} width={width * zoom} renderTextLayer={false} renderAnnotationLayer={false} loading={<div style={{ width: width * zoom, height: width * zoom * 1.41 }} className="animate-pulse bg-card" />} />
              </div>
            ))}
          </Document>
        )}
      </div>
    </div>
  );
}

function Loading() {
  return (
    <div className="flex h-64 flex-col items-center justify-center gap-3 text-muted-foreground">
      <Loader2 className="size-8 animate-spin text-gold" />
      <p className="text-sm">Wczytywanie dokumentu…</p>
    </div>
  );
}
function ErrorBox() {
  return (
    <div className="flex h-64 flex-col items-center justify-center gap-3 text-center text-muted-foreground">
      <TriangleAlert className="size-8 text-destructive" />
      <p className="text-sm">Nie udało się wczytać dokumentu PDF.<br />Sprawdź połączenie i odśwież stronę.</p>
    </div>
  );
}
