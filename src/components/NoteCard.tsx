import { Link } from "@tanstack/react-router";
import { Calendar, Download, FileText, HardDrive, Eye } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { downloadNote, formatDate, formatSize, type Note } from "@/lib/notes";

export function NoteCard({ note, index }: { note: Note; index: number }) {
  return (
    <article style={{ animationDelay: `${Math.min(index, 10) * 40}ms` }} className="group relative flex animate-fade-up flex-col rounded-2xl border border-border bg-card p-5 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className="mb-4 flex items-start justify-between gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-gradient-gold shadow-soft transition-transform group-hover:scale-105">
          <FileText className="size-6" />
        </span>
        <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">{note.categories?.name ?? "Inne"}</span>
      </div>
      <h3 className="text-lg font-semibold leading-snug">
        <Link to="/notes/$id" params={{ id: note.id }} className="after:absolute after:inset-0 hover:text-gold-dark">{note.title}</Link>
      </h3>
      <p className="mt-2 line-clamp-3 flex-1 text-sm text-muted-foreground">{note.description || "Brak opisu."}</p>
      <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1"><Calendar className="size-3.5" />{formatDate(note.created_at)}</span>
        <span className="inline-flex items-center gap-1"><HardDrive className="size-3.5" />{formatSize(note.file_size)}</span>
      </div>
      <div className="relative z-10 mt-5 grid grid-cols-2 gap-2">
        <Button asChild>
          <Link to="/notes/$id" params={{ id: note.id }}><Eye /> Otwórz PDF</Link>
        </Button>
        <Button variant="outline" onClick={() => downloadNote(note).catch((e: Error) => toast.error(e.message))}><Download /> Pobierz</Button>
      </div>
    </article>
  );
}
