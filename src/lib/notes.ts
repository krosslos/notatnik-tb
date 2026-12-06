import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const BUCKET = "notes-pdf";
export const MAX_FILE_SIZE = 20 * 1024 * 1024;

export type Category = { id: string; name: string; created_at: string };
export type Note = {
  id: string;
  title: string;
  description: string;
  category_id: string | null;
  file_path: string;
  file_size: number;
  created_at: string;
  updated_at: string;
  categories: { name: string } | null;
};

export const categoriesQuery = queryOptions({
  queryKey: ["categories"],
  queryFn: async (): Promise<Category[]> => {
    const { data, error } = await supabase.from("categories").select("*").order("name");
    if (error) throw new Error("Nie udało się wczytać kategorii.");
    return data;
  },
});

export const notesQuery = queryOptions({
  queryKey: ["notes"],
  queryFn: async (): Promise<Note[]> => {
    const { data, error } = await supabase
      .from("notes")
      .select("*, categories(name)")
      .order("created_at", { ascending: false });
    if (error) throw new Error("Nie udało się wczytać notatek.");
    return data as Note[];
  },
});

export const noteQuery = (id: string) =>
  queryOptions({
    queryKey: ["notes", id],
    queryFn: async (): Promise<Note | null> => {
      const { data, error } = await supabase
        .from("notes")
        .select("*, categories(name)")
        .eq("id", id)
        .maybeSingle();
      if (error) throw new Error("Nie udało się wczytać notatki.");
      return data as Note | null;
    },
  });

export const fileUrlQuery = (path: string) =>
  queryOptions({
    queryKey: ["file-url", path],
    staleTime: 50 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, 3600);
      if (error) throw new Error("Nie udało się przygotować pliku.");
      return data.signedUrl;
    },
  });

export function safeFileName(title: string) {
  const base = title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `${base || "notatka"}.pdf`;
}

export async function downloadNote(note: Pick<Note, "file_path" | "title">) {
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(note.file_path, 300, { download: safeFileName(note.title) });
  if (error) throw new Error("Nie udało się pobrać pliku.");
  window.location.href = data.signedUrl;
}

export function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} MB`;
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("pl-PL", { day: "numeric", month: "long", year: "numeric" });
}

export function validatePdf(file: File): string | null {
  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (!isPdf) return "Dozwolone są wyłącznie pliki PDF.";
  if (file.size > MAX_FILE_SIZE) return "Plik jest za duży. Maksymalny rozmiar to 20 MB.";
  if (file.size === 0) return "Plik jest pusty.";
  return null;
}

/** Upload with progress via the Storage REST endpoint (supabase-js has no progress events). */
export async function uploadPdf(file: File, path: string, onProgress: (pct: number) => void, upsert = false) {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Sesja wygasła. Zaloguj się ponownie.");
  const url = `${import.meta.env["VITE_SUPABASE_URL"]}/storage/v1/object/${BUCKET}/${path}`;
  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.setRequestHeader("apikey", import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"]);
    xhr.setRequestHeader("Content-Type", "application/pdf");
    xhr.setRequestHeader("x-upsert", upsert ? "true" : "false");
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => (xhr.status < 300 ? resolve() : reject(new Error("Przesyłanie pliku nie powiodło się.")));
    xhr.onerror = () => reject(new Error("Błąd połączenia podczas przesyłania."));
    xhr.send(file);
  });
}
