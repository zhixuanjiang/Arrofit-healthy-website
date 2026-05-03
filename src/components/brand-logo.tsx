import Link from "next/link";

export function BrandLogo({
  href = "/",
  size = "md",
  tone = "default",
}: {
  href?: string;
  size?: "sm" | "md";
  /** Light mark + wordmark for dark backgrounds (e.g. footer). */
  tone?: "default" | "dark";
}) {
  const textClass =
    size === "sm"
      ? "text-sm tracking-wide"
      : "text-base tracking-[0.14em]";

  const markSize = size === "sm" ? 18 : 22;

  const linkTone =
    tone === "dark"
      ? "text-stone-100 hover:bg-white/10"
      : "text-foreground hover:bg-surface-2/70";

  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-3 rounded-full px-2 py-1 transition-colors ${linkTone}`}
      aria-label="AuroFit"
    >
      <LogoMark size={markSize} />
      <span className={`font-medium ${textClass}`}>AUROFIT</span>
    </Link>
  );
}

function LogoMark({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      role="img"
      aria-hidden="true"
    >
      <path
        d="M12 2.75c4.865 0 8.81 3.945 8.81 8.81S16.865 20.37 12 20.37c-2.6 0-4.94-1.13-6.55-2.93"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M5.45 17.44c-1.45-1.68-2.32-3.86-2.32-6.24C3.13 6.34 7.08 2.4 11.94 2.4"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        opacity="0.35"
      />
      <path
        d="M7.2 12.1c2.2-2.55 4.6-3.85 7.2-3.9 1.05-.02 2.1.17 3.15.57"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

