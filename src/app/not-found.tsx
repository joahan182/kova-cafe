import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-espresso px-6 text-center">
      <div>
        <p className="font-script gold-text text-8xl">Kova</p>
        <h1 className="font-display mt-4 text-4xl text-cream">Esta página no existe</h1>
        <Link href="/" className="btn-gold mt-8">Volver al inicio</Link>
      </div>
    </main>
  );
}
