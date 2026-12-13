import {
  Boxes,
  ClipboardList,
  Cog,
  Hammer,
  HandCoins,
  LayoutDashboard,
  Package,
  Palette,
  Shapes,
  ShoppingBag,
  Store,
  Tags,
  type LucideIcon,
} from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon; mobile?: boolean };

export const NAV: NavItem[] = [
  { href: "/", label: "Painel", icon: LayoutDashboard, mobile: true },
  { href: "/vender", label: "Vender", icon: ShoppingBag, mobile: true },
  { href: "/producao", label: "Produção", icon: Hammer, mobile: true },
  { href: "/cores", label: "Cores", icon: Palette, mobile: true },
  { href: "/acabamentos", label: "Acabamentos", icon: Package },
  { href: "/modelos", label: "Modelos", icon: Shapes },
  { href: "/produtos", label: "Produtos", icon: Tags },
  { href: "/estoque", label: "Estoque", icon: Boxes },
  { href: "/feiras", label: "Feiras", icon: Store },
  { href: "/encomendas", label: "Encomendas", icon: ClipboardList },
  { href: "/acertos", label: "Acertos", icon: HandCoins },
  { href: "/configuracoes", label: "Configurações", icon: Cog },
];
