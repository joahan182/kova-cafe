"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useDict } from "@/components/ui/DictProvider";
import { CupArt } from "@/components/menu/CupArt";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 grid place-items-center md:justify-end md:pr-[12%]">
      <CupArt slug="biscoff" className="h-[46vh] w-auto opacity-70 blur-[2px]" />
    </div>
  ),
});

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const t = useDict();
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const textY = useTransform(scrollY, [0, 700], [0, reduce ? 0 : -120]);
  const textOpacity = useTransform(scrollY, [0, 500], [1, 0]);

  const line = (text: string, i: number, cls = "") => (
    <span className="block overflow-hidden pb-[0.08em]">
      <motion.span
        className={`block ${cls}`}
        initial={reduce ? false : { y: "115%", rotate: 3 }}
        animate={{ y: "0%", rotate: 0 }}
        transition={{ duration: 1.3, delay: 0.35 + i * 0.12, ease }}
      >
        {text}
      </motion.span>
    </span>
  );

  return (
    <section className="grain relative h-[100svh] min-h-[640px] overflow-hidden bg-[radial-gradient(ellipse_at_70%_40%,#3a2717_0%,#1a120d_45%,#0d0a08_100%)]">
      {/* warm candle glow */}
      <div className="pointer-events-none absolute top-1/3 right-[12%] h-[60vh] w-[60vh] rounded-full bg-gold/20 blur-[120px]" aria-hidden />
      <HeroScene />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-[#0d0a08] via-[#0d0a08]/85 to-transparent md:hidden" aria-hidden />

      <motion.div style={{ y: textY, opacity: textOpacity }} className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-6 pb-[9svh] sm:px-8 md:justify-center md:pb-0">
        <motion.p
          className="eyebrow mb-6 flex items-center gap-3 text-gold-light"
          initial={reduce ? false : { opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, delay: 0.2, ease }}
        >
          <span className="h-px w-10 bg-gold-light/70" /> {t.hero.eyebrow}
        </motion.p>
        <h1 className="font-display max-w-[11ch] text-[clamp(2.9rem,10vw,8.6rem)] leading-[0.86] font-medium tracking-[-0.02em] text-cream drop-shadow-[0_10px_30px_rgba(0,0,0,.5)]">
          {line(t.hero.title1, 0)}
          {line(t.hero.title2, 1, "font-script gold-text gold-shine pl-[0.08em] text-[1.18em] font-normal tracking-normal")}
          {line(t.hero.title3, 2)}
        </h1>
        <motion.p
          className="mt-7 hidden max-w-md text-base leading-relaxed text-cream/70 sm:block sm:text-lg"
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.9, ease }}
        >
          {t.hero.sub}
        </motion.p>
        <motion.div
          className="mt-9 flex flex-wrap gap-3"
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.05, ease }}
        >
          <Link href="/menu" className="btn-gold">
            {t.hero.order}
            <span aria-hidden>→</span>
          </Link>
          <Link href="/menu#lattes" className="btn-ghost">
            {t.hero.explore}
          </Link>
        </motion.div>
      </motion.div>

      <motion.div
        className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 md:flex flex-col items-center gap-3 text-[10px] tracking-[0.4em] text-cream/50 uppercase"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8 }}
        aria-hidden
      >
        {t.hero.scroll}
        <span className="relative h-12 w-px overflow-hidden bg-cream/15">
          <motion.span
            className="absolute inset-x-0 top-0 h-1/2 bg-gold-light"
            animate={reduce ? undefined : { y: ["-100%", "200%"] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          />
        </span>
      </motion.div>
    </section>
  );
}
