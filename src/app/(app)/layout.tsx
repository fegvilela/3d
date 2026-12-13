import { exigirLoja } from "@/lib/dal";
import { BottomNav, Sidebar } from "@/components/app/nav";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const loja = await exigirLoja();
  return (
    <div className="flex min-h-dvh">
      <Sidebar loja={loja.nome} />
      <main className="mx-auto w-full max-w-5xl flex-1 p-4 pb-24 md:p-8">{children}</main>
      <BottomNav />
    </div>
  );
}
