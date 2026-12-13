"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV } from "./nav-items";

function ativo(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

// Menu lateral (desktop)
export function Sidebar({ loja }: { loja: string }) {
  const pathname = usePathname();
  return (
    <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-1 border-r border-border bg-card p-4 md:flex">
      <p className="mb-4 px-2 font-semibold">✨ {loja}</p>
      {NAV.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm",
            ativo(pathname, href) ? "bg-primary/10 font-medium text-primary" : "hover:bg-muted",
          )}
        >
          <Icon className="size-4" />
          {label}
        </Link>
      ))}
    </aside>
  );
}

// Barra inferior (celular): 4 atalhos + "Mais"
export function BottomNav() {
  const pathname = usePathname();
  const itens = NAV.filter((i) => i.mobile);
  const maisAtivo = !itens.some((i) => ativo(pathname, i.href));
  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-5 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] md:hidden">
      {itens.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className={cn(
            "flex flex-col items-center gap-0.5 py-2 text-xs",
            ativo(pathname, href) ? "text-primary" : "text-muted-foreground",
          )}
        >
          <Icon className="size-5" />
          {label}
        </Link>
      ))}
      <Link
        href="/mais"
        className={cn("flex flex-col items-center gap-0.5 py-2 text-xs", maisAtivo ? "text-primary" : "text-muted-foreground")}
      >
        <Menu className="size-5" />
        Mais
      </Link>
    </nav>
  );
}
