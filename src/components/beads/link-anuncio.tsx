import { ExternalLink } from "lucide-react";

export function LinkAnuncio({ href }: { href: string | null }) {
  if (!href) return <span className="text-muted-foreground">—</span>;
  let host = href;
  try {
    host = new URL(href).hostname.replace(/^www\./, "");
  } catch {}
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary underline">
      {host}
      <ExternalLink className="size-3" />
    </a>
  );
}
