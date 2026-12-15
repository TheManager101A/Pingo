import Image from "next/image";
import Link from "next/link";

/** The orange hanger from the Pingo logo, used as the brand motif. */
export function Hanger({
  className = "",
  stroke = "currentColor",
  strokeWidth = 7,
}: {
  className?: string;
  stroke?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      viewBox="0 0 100 80"
      fill="none"
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M50 30C50 10 68 10 68 24C68 32 56 30 50 38L9 62C3 66 6 72 13 72L87 72C94 72 97 66 91 62L50 38" />
    </svg>
  );
}

/** Logo crop: the source image is a blue square, so we show its centered wordmark band. */
export function Logo({ size = "md", rounded = false, href = "/" }: { size?: "md" | "sm"; rounded?: boolean; href?: string }) {
  const w = size === "md" ? 168 : 132;
  const h = size === "md" ? 56 : 44;
  const dim = size === "md" ? "h-11 w-[132px] sm:h-14 sm:w-[168px]" : "h-11 w-[132px]";
  return (
    <Link
      href={href}
      aria-label="Pingo"
      className={`block shrink-0 overflow-hidden ${dim} ${rounded ? "rounded-xl" : ""}`}
    >
      <Image
        src="/brand/pingo-logo.png"
        alt="Pingo"
        width={w}
        height={w}
        priority
        className="h-full w-full object-cover"
      />
    </Link>
  );
}

export function SectionTitle({
  children,
  href,
  linkLabel,
}: {
  children: React.ReactNode;
  href?: string;
  linkLabel?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-baseline justify-between gap-4">
      <div className="flex items-center gap-3">
        <Hanger className="h-6 w-7 text-orange" />
        <h2 className="font-display text-3xl font-extrabold text-navy md:text-4xl">{children}</h2>
      </div>
      {href && (
        <Link href={href} className="font-bold text-brand hover:text-brand-deep">
          {linkLabel} <span className="rtl:hidden">→</span><span className="ltr:hidden">←</span>
        </Link>
      )}
    </div>
  );
}
