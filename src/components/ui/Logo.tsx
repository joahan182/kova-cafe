import Image from "next/image";

export function LogoSeal({ size = 56, className = "", priority = false }: { size?: number; className?: string; priority?: boolean }) {
  return (
    <Image
      src="/brand/kova-logo.png"
      alt="KOVA Café"
      width={size}
      height={size}
      priority={priority}
      className={`rounded-full ${className}`}
    />
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-display leading-none font-semibold tracking-tight ${className}`}>
      <span className="gold-text gold-shine">Kova</span>
    </span>
  );
}
