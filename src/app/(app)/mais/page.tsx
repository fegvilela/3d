import Link from "next/link";
import { NAV } from "@/components/app/nav-items";

export default function MaisPage() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">Mais</h1>
      <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
        {NAV.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link href={href} className="flex items-center gap-3 px-4 py-3 hover:bg-muted">
              <Icon className="size-5 text-primary" />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
