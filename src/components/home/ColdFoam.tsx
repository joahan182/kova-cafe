"use client";
import { motion, useReducedMotion } from "framer-motion";
import { Reveal, SplitReveal } from "@/components/ui/Reveal";

const FOAMS = [
  { name: "Vanilla", color: "#f8f0de", accent: "#e8d6b0" },
  { name: "Caramelo", color: "#ecd09c", accent: "#c4842f" },
  { name: "Biscoff", color: "#e4c391", accent: "#9b5f2a" },
  { name: "Banana", color: "#f5e6a4", accent: "#d9b84a" },
];

export function ColdFoam() {
  const reduce = useReducedMotion();
  return (
    <section className="paper relative overflow-hidden py-28 sm:py-36">
      <div className="mx-auto max-w-6xl px-6 text-center sm:px-8">
        <Reveal>
          <div className="ornament">
            <span className="eyebrow">Cold foam</span>
          </div>
        </Reveal>
        <h2 className="font-display mx-auto mt-8 max-w-4xl text-[clamp(2.6rem,6vw,5.4rem)] leading-[0.95] text-ink">
          <SplitReveal text="Todas nuestras bebidas llevan" />{" "}
          <span className="font-script text-caramel text-[1.15em]">
            <SplitReveal text="cold foam." delay={0.35} />
          </span>
        </h2>
        <Reveal delay={0.2}>
          <p className="mx-auto mt-8 max-w-xl text-lg text-cocoa">
            Vainilla, caramelo, Biscoff o banana: tú eliges la espuma que corona tu latte.
          </p>
        </Reveal>

        <ul className="mt-16 grid grid-cols-2 gap-6 sm:grid-cols-4 sm:gap-8">
          {FOAMS.map((f, i) => (
            <Reveal as="li" key={f.name} delay={0.1 * i}>
              <motion.div
                className="group mx-auto flex flex-col items-center"
                whileHover={reduce ? undefined : { y: -10 }}
                transition={{ type: "spring", stiffness: 220, damping: 16 }}
              >
                <motion.div
                  className="relative aspect-square w-32 rounded-full sm:w-40"
                  style={{
                    background: `radial-gradient(circle at 32% 28%, #fff 0%, ${f.color} 30%, ${f.accent} 100%)`,
                    boxShadow: `0 30px 50px -20px ${f.accent}, inset -12px -16px 30px rgba(0,0,0,.12), inset 10px 12px 24px rgba(255,255,255,.7)`,
                  }}
                  animate={reduce ? undefined : { y: [0, -8, 0] }}
                  transition={{ duration: 5 + i, repeat: Infinity, ease: "easeInOut" }}
                >
                  <span className="absolute top-[18%] left-[24%] h-[18%] w-[26%] rotate-[-30deg] rounded-full bg-white/70 blur-[3px]" />
                </motion.div>
                <p className="font-display mt-6 text-3xl text-ink">{f.name}</p>
              </motion.div>
            </Reveal>
          ))}
        </ul>

        <Reveal delay={0.2}>
          <p className="mt-16 inline-flex items-center gap-4 rounded-full border border-gold/50 px-6 py-3 text-sm tracking-[0.25em] text-cocoa uppercase">
            Extra shot <span className="font-display text-xl tracking-normal text-ink normal-case">+$10</span>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
