import { useRef, useState } from "react";
import { FileUp, FileText, X } from "lucide-react";
import { validatePdf, formatSize } from "@/lib/notes";

export function PdfDrop({ file, onFile, label = "Przeciągnij plik PDF tutaj" }: { file: File | null; onFile: (f: File | null) => void; label?: string }) {
  const [drag, setDrag] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const take = (f: File | undefined) => {
    if (!f) return;
    const e = validatePdf(f);
    setErr(e);
    onFile(e ? null : f);
  };
  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        aria-label="Wybierz plik PDF"
        onClick={() => input.current?.click()}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); take(e.dataTransfer.files[0]); }}
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-8 text-center transition ${drag ? "border-gold bg-accent" : "border-border bg-secondary/40 hover:border-gold hover:bg-secondary"}`}
      >
        {file ? (
          <div className="flex items-center gap-3">
            <FileText className="size-8 text-gold-dark" />
            <div className="text-left"><p className="font-medium">{file.name}</p><p className="text-xs text-muted-foreground">{formatSize(file.size)}</p></div>
            <button type="button" aria-label="Usuń plik" onClick={(e) => { e.stopPropagation(); onFile(null); }} className="rounded-full p-1 hover:bg-card"><X className="size-4" /></button>
          </div>
        ) : (
          <>
            <FileUp className="size-8 text-gold-dark" />
            <p className="font-medium">{label}</p>
            <p className="text-xs text-muted-foreground">lub kliknij, aby wybrać · tylko PDF · maks. 20 MB</p>
          </>
        )}
        <input ref={input} type="file" accept="application/pdf,.pdf" className="hidden" onChange={(e) => { take(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
      {err && <p role="alert" className="mt-2 text-sm text-destructive">{err}</p>}
    </div>
  );
}
