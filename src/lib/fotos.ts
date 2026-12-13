import "server-only";
import { createClient } from "@/lib/supabase/server";

// URLs temporárias (1 h) para fotos do bucket privado "fotos"
export async function urlsAssinadas(paths: (string | null | undefined)[]) {
  const validos = [...new Set(paths.filter((p): p is string => !!p))];
  if (!validos.length) return new Map<string, string>();
  const supabase = await createClient();
  const { data } = await supabase.storage.from("fotos").createSignedUrls(validos, 3600);
  return new Map((data ?? []).filter((d) => d.signedUrl && d.path).map((d) => [d.path!, d.signedUrl]));
}
