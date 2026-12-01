import { Link } from "@tanstack/react-router";
import { BookOpen } from "lucide-react";

export function Logo() {
  return (
    <Link to="/" className="group inline-flex items-center gap-2.5">
      <span className="grid size-10 place-items-center rounded-xl bg-gradient-gold shadow-soft transition-transform group-hover:-rotate-6">
        <BookOpen className="size-5 text-foreground" />
      </span>
      <span className="text-xl font-bold tracking-tight">Notatnik</span>
    </Link>
  );
}
