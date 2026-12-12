import { LoginForm } from "./LoginForm";
import { LogoSeal } from "@/components/ui/Logo";

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  return (
    <main className="grid min-h-screen place-items-center px-5">
      <div className="w-full max-w-sm rounded-3xl border border-ink/10 bg-white p-8 shadow-xl">
        <div className="flex flex-col items-center text-center">
          <LogoSeal size={72} />
          <h1 className="font-display mt-4 text-3xl">Panel KOVA</h1>
        </div>
        {!configured ? (
          <p className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
            Supabase aún no está configurado. Agrega las variables de entorno (ver README) para activar el panel.
          </p>
        ) : (
          <>
            {sp.denied && <p className="mt-6 rounded-xl bg-red-50 p-3 text-sm text-red-800">Esta cuenta no tiene acceso al panel.</p>}
            <LoginForm />
          </>
        )}
      </div>
    </main>
  );
}
