import { Reveal } from "@/components/ui/Reveal";

const STEPS = [
  ["Elige", "Escoge tu latte favorito y el tamaño: 12 oz o 16 oz."],
  ["Personaliza", "Elige tu cold foam y agrega un extra shot si se te antoja."],
  ["Paga en línea", "Pago seguro con Mercado Pago. Nunca guardamos los datos de tu tarjeta."],
  ["Recoge", "Te confirmamos por correo y recoges tu pedido en KOVA."],
];

export function Experience() {
  return (
    <section className="paper relative py-28 sm:py-36">
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <Reveal>
          <p className="eyebrow text-caramel">Tu experiencia KOVA</p>
          <h2 className="font-display mt-4 max-w-2xl text-[clamp(2.6rem,5vw,4.5rem)] leading-[0.95] text-ink">
            Tu latte, <span className="font-script text-caramel">a tu manera</span>
          </h2>
        </Reveal>
        <ol className="mt-16 grid gap-px overflow-hidden rounded-[2rem] border border-ink/10 bg-ink/10 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([title, body], i) => (
            <Reveal as="li" key={title} delay={i * 0.08} className="group bg-cream p-8 transition-colors duration-700 hover:bg-white/70">
              <span className="font-display text-6xl text-gold/50 transition-colors duration-700 group-hover:text-gold">0{i + 1}</span>
              <h3 className="font-display mt-6 text-3xl text-ink">{title}</h3>
              <p className="mt-3 text-cocoa">{body}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
