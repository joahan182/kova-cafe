import { SplitReveal } from "@/components/ui/Reveal";

export function PageHero({ eyebrow, title, script, sub }: { eyebrow: string; title: string; script?: string; sub?: string }) {
  return (
    <section className="grain relative overflow-hidden bg-[radial-gradient(ellipse_at_50%_0%,#3a2717,#120e0b_70%)] pt-40 pb-20 text-center sm:pt-48 sm:pb-24">
      <p className="eyebrow text-gold">{eyebrow}</p>
      <h1 className="font-display mx-auto mt-5 max-w-4xl px-6 text-[clamp(3.2rem,9vw,7.5rem)] leading-[0.9] text-cream">
        <SplitReveal text={title} />
        {script && (
          <>
            {" "}
            <span className="font-script gold-text text-[1.1em]">
              <SplitReveal text={script} delay={0.25} />
            </span>
          </>
        )}
      </h1>
      {sub && <p className="mx-auto mt-6 max-w-lg px-6 text-lg text-cream/65">{sub}</p>}
    </section>
  );
}
