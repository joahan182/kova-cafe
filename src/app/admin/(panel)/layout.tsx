import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { LogoSeal } from "@/components/ui/Logo";
import { signOut } from "../actions";

const NAV = [
  ["/admin", "Pedidos"],
  ["/admin/menu", "Menú"],
  ["/admin/descuentos", "Descuentos"],
  ["/admin/galeria", "Galería"],
  ["/admin/reportes", "Reportes"],
  ["/admin/ajustes", "Ajustes"],
];

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { user, role } = await requireAdmin();
  return (
    <div className="md:flex">
      <aside className="sticky top-0 z-30 border-b border-ink/10 bg-espresso text-cream md:h-screen md:w-60 md:shrink-0 md:border-r md:border-b-0">
        <div className="flex items-center gap-3 px-5 py-4">
          <LogoSeal size={40} />
          <div className="text-sm leading-tight">
            <p className="font-display text-lg">Panel KOVA</p>
            <p className="text-xs text-cream/50">{role === "owner" ? "Dueño" : "Personal"}</p>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pb-0" aria-label="Panel">
          {NAV.map(([href, label]) => (
            <Link key={href} href={href} className="shrink-0 rounded-xl px-4 py-2.5 text-sm text-cream/80 hover:bg-white/10 hover:text-cream">
              {label}
            </Link>
          ))}
        </nav>
        <div className="hidden px-5 py-6 text-xs text-cream/50 md:absolute md:bottom-0 md:block">
          <p className="truncate">{user.email}</p>
          <form action={signOut}>
            <button className="mt-2 underline hover:text-cream">Cerrar sesión</button>
          </form>
          <Link href="/" className="mt-2 block underline hover:text-cream">Ver sitio</Link>
        </div>
      </aside>
      <div className="min-w-0 flex-1 p-4 sm:p-8">{children}</div>
    </div>
  );
}
