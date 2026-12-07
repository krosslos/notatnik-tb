import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import {
  FileText,
  Fingerprint,
  FolderPlus,
  KeyRound,
  Loader2,
  LogOut,
  Pencil,
  Plus,
  Tags,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { verifyAdmin } from "@/lib/admin.functions";
import {
  BUCKET,
  categoriesQuery,
  formatDate,
  formatSize,
  notesQuery,
  uploadPdf,
  type Note,
} from "@/lib/notes";
import { SiteHeader } from "@/components/SiteHeader";
import { PdfDrop } from "@/components/admin/PdfDrop";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { AdminLoginDialog } from "@/components/AdminLoginDialog";
import { PasskeyLoginButton } from "@/components/PasskeyLoginButton";
import { PasskeyManager } from "@/components/admin/PasskeyManager";
import { AdminInstallCard } from "@/components/admin/AdminInstallCard";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Panel administratora – Notatnik" },
      {
        name: "description",
        content: "Bezpieczna aplikacja administratora do zarządzania szkolnymi notatkami PDF.",
      },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Panel administratora – Notatnik" },
      {
        property: "og:description",
        content: "Zarządzaj notatkami i loguj się bezpiecznie kluczem dostępu.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "theme-color", content: "#FDC823" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { name: "apple-mobile-web-app-title", content: "Notatnik Admin" },
    ],
    links: [
      { rel: "manifest", href: "/manifest-admin.webmanifest" },
      { rel: "apple-touch-icon", href: "/admin-icon-192.png" },
    ],
  }),
  component: AdminPage,
});

const newPath = () => `${crypto.randomUUID()}.pdf`;

function AdminPage() {
  const verify = useServerFn(verifyAdmin);
  const navigate = useNavigate();
  const [state, setState] = useState<"loading" | "ok" | "denied">("loading");

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) return setState("denied");
      try {
        setState((await verify()).isAdmin ? "ok" : "denied");
      } catch {
        setState("denied");
      }
    })();
  }, [verify]);

  const logout = async () => {
    await supabase.auth.signOut();
    toast.success("Wylogowano");
    navigate({ to: "/" });
  };

  if (state === "loading")
    return (
      <div className="grid h-[70vh] place-items-center">
        <Loader2 className="size-8 animate-spin text-gold" />
      </div>
    );
  if (state === "denied") return <AdminAccess onSuccess={() => setState("ok")} />;

  return (
    <>
      <SiteHeader>
        <div className="flex items-center gap-2">
          <PasswordButton />
          <Button variant="outline" size="sm" onClick={logout}>
            <LogOut /> Wyloguj
          </Button>
        </div>
      </SiteHeader>
      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Panel administratora</h1>
          <p className="text-muted-foreground">Zarządzaj notatkami i kategoriami.</p>
        </div>
        <Stats />
        <AdminInstallCard />
        <PasskeyManager />
        <div className="grid gap-8 lg:grid-cols-[3fr_2fr]">
          <AddNote />
          <Categories />
        </div>
        <NotesList />
      </main>
    </>
  );
}

function AdminAccess({ onSuccess }: { onSuccess: () => void }) {
  const [loginOpen, setLoginOpen] = useState(false);
  return (
    <main className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4 py-16">
      <div className="rounded-3xl border border-border bg-card p-8 text-center shadow-soft">
        <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-gradient-gold shadow-soft">
          <Fingerprint className="size-8" />
        </span>
        <h1 className="mt-5 text-2xl font-bold">Panel administratora</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Zaloguj się odciskiem palca zapisaną na tym telefonie lub użyj hasła.
        </p>
        <div className="mt-7 space-y-3">
          <PasskeyLoginButton onSuccess={onSuccess} />
          <Button className="w-full" size="lg" onClick={() => setLoginOpen(true)}>
            <KeyRound /> Zaloguj e-mailem i hasłem
          </Button>
          <Button asChild variant="ghost" className="w-full">
            <Link to="/">Wróć do notatek</Link>
          </Button>
        </div>
      </div>
      <AdminLoginDialog open={loginOpen} onOpenChange={setLoginOpen} />
    </main>
  );
}

function Stats() {
  const notes = useQuery(notesQuery);
  const cats = useQuery(categoriesQuery);
  const total = (notes.data ?? []).reduce((s, n) => s + n.file_size, 0);
  const items = [
    { icon: <FileText />, label: "Notatki", value: notes.data?.length ?? "…" },
    { icon: <Tags />, label: "Kategorie", value: cats.data?.length ?? "…" },
    { icon: <Upload />, label: "Łączny rozmiar", value: notes.data ? formatSize(total) : "…" },
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {items.map((i) => (
        <div
          key={i.label}
          className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft"
        >
          <span className="grid size-12 place-items-center rounded-xl bg-gradient-gold [&_svg]:size-5">
            {i.icon}
          </span>
          <div>
            <p className="text-sm text-muted-foreground">{i.label}</p>
            <p className="text-2xl font-bold">{i.value}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function CategorySelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const cats = useQuery(categoriesQuery);
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-full rounded-xl">
        <SelectValue placeholder="Wybierz przedmiot" />
      </SelectTrigger>
      <SelectContent>
        {cats.data?.map((c) => (
          <SelectItem key={c.id} value={c.id}>
            {c.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function AddNote() {
  const qc = useQueryClient();
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [cat, setCat] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState<number | null>(null);

  const m = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error("Dodaj plik PDF.");
      if (!cat) throw new Error("Wybierz przedmiot.");
      const path = newPath();
      setProgress(0);
      await uploadPdf(file, path, setProgress);
      const { error } = await supabase.from("notes").insert({
        title: title.trim(),
        description: desc.trim(),
        category_id: cat,
        file_path: path,
        file_size: file.size,
      });
      if (error) {
        await supabase.storage.from(BUCKET).remove([path]);
        throw new Error("Nie udało się zapisać notatki.");
      }
    },
    onSuccess: () => {
      toast.success("Notatka została opublikowana");
      setTitle("");
      setDesc("");
      setFile(null);
      qc.invalidateQueries({ queryKey: ["notes"] });
    },
    onError: (e: Error) => toast.error(e.message),
    onSettled: () => setProgress(null),
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        m.mutate();
      }}
      className="space-y-4 rounded-3xl border border-border bg-card p-6 shadow-soft"
    >
      <h2 className="flex items-center gap-2 text-xl font-semibold">
        <Plus className="size-5 text-gold-dark" /> Dodaj notatkę
      </h2>
      <div className="space-y-2">
        <Label htmlFor="n-title">Tytuł</Label>
        <Input
          id="n-title"
          required
          maxLength={200}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label>Przedmiot</Label>
        <CategorySelect value={cat} onChange={setCat} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="n-desc">Opis</Label>
        <Textarea
          id="n-desc"
          rows={4}
          maxLength={5000}
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
        />
      </div>
      <PdfDrop file={file} onFile={setFile} />
      {progress !== null && (
        <div className="space-y-1">
          <Progress value={progress} />
          <p className="text-xs text-muted-foreground">Przesyłanie… {progress}%</p>
        </div>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={m.isPending}>
        {m.isPending ? <Loader2 className="animate-spin" /> : <Upload />} Opublikuj notatkę
      </Button>
    </form>
  );
}

function Categories() {
  const qc = useQueryClient();
  const cats = useQuery(categoriesQuery);
  const notes = useQuery(notesQuery);
  const [name, setName] = useState("");
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["categories"] });
    qc.invalidateQueries({ queryKey: ["notes"] });
  };
  const add = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("categories").insert({ name: name.trim() });
      if (error)
        throw new Error(
          error.code === "23505"
            ? "Taka kategoria już istnieje."
            : "Nie udało się dodać kategorii.",
        );
    },
    onSuccess: () => {
      toast.success("Dodano kategorię");
      setName("");
      refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("categories").delete().eq("id", id);
      if (error) throw new Error("Nie udało się usunąć kategorii.");
    },
    onSuccess: () => {
      toast.success("Usunięto kategorię");
      refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <div className="space-y-4 rounded-3xl border border-border bg-card p-6 shadow-soft">
      <h2 className="flex items-center gap-2 text-xl font-semibold">
        <FolderPlus className="size-5 text-gold-dark" /> Kategorie
      </h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) add.mutate();
        }}
        className="flex gap-2"
      >
        <Input
          aria-label="Nazwa kategorii"
          placeholder="Nowa kategoria"
          maxLength={60}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Button type="submit" disabled={add.isPending}>
          <Plus /> Dodaj
        </Button>
      </form>
      <ul className="max-h-96 space-y-1 overflow-auto">
        {cats.data?.map((c) => {
          const count = notes.data?.filter((n) => n.category_id === c.id).length ?? 0;
          return (
            <li
              key={c.id}
              className="flex items-center justify-between rounded-xl px-3 py-2 hover:bg-secondary/60"
            >
              <span className="text-sm">
                {c.name} <span className="text-muted-foreground">({count})</span>
              </span>
              <ConfirmDelete
                title={`Usunąć kategorię „${c.name}”?`}
                text={
                  count
                    ? "Notatki z tej kategorii pozostaną, ale stracą przypisany przedmiot."
                    : "Tej operacji nie można cofnąć."
                }
                onConfirm={() => del.mutate(c.id)}
                small
              />
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function ConfirmDelete({
  title,
  text,
  onConfirm,
  small,
}: {
  title: string;
  text: string;
  onConfirm: () => void;
  small?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        variant="ghost"
        size={small ? "icon" : "sm"}
        aria-label="Usuń"
        onClick={() => setOpen(true)}
        className="text-destructive hover:text-destructive"
      >
        <Trash2 />
        {!small && "Usuń"}
      </Button>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>{title}</AlertDialogTitle>
            <AlertDialogDescription>{text}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Anuluj</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={onConfirm}
            >
              Usuń
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function NotesList() {
  const qc = useQueryClient();
  const notes = useQuery(notesQuery);
  const [editing, setEditing] = useState<Note | null>(null);
  const del = useMutation({
    mutationFn: async (n: Note) => {
      const { error } = await supabase.from("notes").delete().eq("id", n.id);
      if (error) throw new Error("Nie udało się usunąć notatki.");
      await supabase.storage.from(BUCKET).remove([n.file_path]);
    },
    onSuccess: () => {
      toast.success("Notatka została usunięta");
      qc.invalidateQueries({ queryKey: ["notes"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <section className="rounded-3xl border border-border bg-card p-6 shadow-soft">
      <h2 className="mb-4 text-xl font-semibold">Opublikowane notatki</h2>
      {notes.isPending ? (
        <Loader2 className="mx-auto size-6 animate-spin text-gold" />
      ) : notes.isError ? (
        <p className="text-sm text-destructive">
          Błąd połączenia.{" "}
          <button className="underline" onClick={() => notes.refetch()}>
            Spróbuj ponownie
          </button>
        </p>
      ) : notes.data.length === 0 ? (
        <p className="py-8 text-center text-muted-foreground">Nie dodano jeszcze żadnych notatek</p>
      ) : (
        <ul className="divide-y divide-border">
          {notes.data.map((n) => (
            <li key={n.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
              <div className="min-w-0">
                <Link
                  to="/notes/$id"
                  params={{ id: n.id }}
                  className="block truncate font-medium hover:text-gold-dark"
                >
                  {n.title}
                </Link>
                <p className="truncate text-xs text-muted-foreground">
                  {n.categories?.name ?? "Bez kategorii"} · {formatDate(n.created_at)} ·{" "}
                  {formatSize(n.file_size)}
                </p>
              </div>
              <div className="flex shrink-0 gap-1">
                <Button variant="ghost" size="sm" onClick={() => setEditing(n)}>
                  <Pencil />
                  <span className="hidden sm:inline">Edytuj</span>
                </Button>
                <ConfirmDelete
                  title={`Usunąć „${n.title}”?`}
                  text="Notatka i plik PDF zostaną trwale usunięte."
                  onConfirm={() => del.mutate(n)}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
      {editing && <EditDialog note={editing} onClose={() => setEditing(null)} />}
    </section>
  );
}

function EditDialog({ note, onClose }: { note: Note; onClose: () => void }) {
  const qc = useQueryClient();
  const [title, setTitle] = useState(note.title);
  const [desc, setDesc] = useState(note.description);
  const [cat, setCat] = useState(note.category_id ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const m = useMutation({
    mutationFn: async () => {
      let file_path = note.file_path,
        file_size = note.file_size;
      if (file) {
        file_path = newPath();
        file_size = file.size;
        setProgress(0);
        await uploadPdf(file, file_path, setProgress);
      }
      const { error } = await supabase
        .from("notes")
        .update({
          title: title.trim(),
          description: desc.trim(),
          category_id: cat || null,
          file_path,
          file_size,
        })
        .eq("id", note.id);
      if (error) {
        if (file) await supabase.storage.from(BUCKET).remove([file_path]);
        throw new Error("Nie udało się zapisać zmian.");
      }
      if (file) await supabase.storage.from(BUCKET).remove([note.file_path]);
    },
    onSuccess: () => {
      toast.success("Zapisano zmiany w notatce");
      qc.invalidateQueries({ queryKey: ["notes"] });
      onClose();
    },
    onError: (e: Error) => toast.error(e.message),
    onSettled: () => setProgress(null),
  });
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-auto rounded-2xl sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edytuj notatkę</DialogTitle>
        </DialogHeader>
        <form
          id="edit-form"
          onSubmit={(e) => {
            e.preventDefault();
            m.mutate();
          }}
          className="space-y-4"
        >
          <div className="space-y-2">
            <Label htmlFor="e-title">Tytuł</Label>
            <Input
              id="e-title"
              required
              maxLength={200}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Przedmiot</Label>
            <CategorySelect value={cat} onChange={setCat} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="e-desc">Opis</Label>
            <Textarea
              id="e-desc"
              rows={4}
              maxLength={5000}
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Podmień plik PDF (opcjonalnie)</Label>
            <PdfDrop file={file} onFile={setFile} label="Przeciągnij nowy plik PDF" />
          </div>
          {progress !== null && <Progress value={progress} />}
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Anuluj
          </Button>
          <Button type="submit" form="edit-form" disabled={m.isPending}>
            {m.isPending && <Loader2 className="animate-spin" />} Zapisz
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function PasswordButton() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.length < 8) {
      toast.error("Nowe hasło musi mieć co najmniej 8 znaków.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({
      password: pw,
      current_password: current,
    } as { password: string });
    setBusy(false);
    if (error) {
      toast.error("Nie udało się zmienić hasła. Sprawdź obecne hasło.");
      return;
    }
    toast.success("Hasło zostało zmienione");
    setOpen(false);
    setCurrent("");
    setPw("");
  };
  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
        <KeyRound />
        <span className="hidden sm:inline">Zmień hasło</span>
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-2xl sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Zmień hasło</DialogTitle>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="pw-cur">Obecne hasło</Label>
              <Input
                id="pw-cur"
                type="password"
                required
                autoComplete="current-password"
                value={current}
                onChange={(e) => setCurrent(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pw-new">Nowe hasło</Label>
              <Input
                id="pw-new"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={pw}
                onChange={(e) => setPw(e.target.value)}
              />
            </div>
            <Button type="submit" className="w-full" disabled={busy}>
              {busy && <Loader2 className="animate-spin" />} Zapisz hasło
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
