import { useEffect } from "react";

// Set before first paint when this browser session has not shown the logo intro yet (see RootShell).
export const LOGO_INTRO_BOOTSTRAP =
  "try{if(!sessionStorage.getItem('examio-logo-intro')){sessionStorage.setItem('examio-logo-intro','1');document.documentElement.setAttribute('data-logo-intro','')}}catch(e){}";

type Props = {
  variant?: "mark" | "full";
  /** height of the mark in px; the wordmark scales with it */
  size?: number;
  /** true: plays on every mount (auth pages); "once": only on the first load of a session */
  animated?: boolean | "once";
  className?: string;
};

export function ExamioLogo({ variant = "full", size = 36, animated = false, className = "" }: Props) {
  useEffect(() => {
    if (!animated) return;
    // after the intro has played, later mounts in this session stay still
    const t = setTimeout(() => document.documentElement.removeAttribute("data-logo-intro"), 1200);
    return () => clearTimeout(t);
  }, [animated]);
  const anim = animated === "once" ? "ex-logo-once" : animated ? "ex-logo-anim" : "";
  return (
    <span className={`inline-flex shrink-0 items-center ${anim} ${className}`} style={{ gap: size * 0.22 }}>
      <svg viewBox="0 0 64 64" width={size} height={size} role="img" aria-label="Examio" className="shrink-0">
        <rect x="1" y="1" width="62" height="62" rx="10" fill="#F58A54" />
        <g fill="#221E1C">
          <path d="M17 15h15v3l-4 1v26l4 1v3H17v-3l4-1V19l-4-1z" />
          <path className="ex-top" d="M27 15h21l-2 11h-3l-1-7H27z" />
          <path className="ex-middle" d="M27 29h10l2-4h3v14h-3l-2-5H27z" />
          <path className="ex-bottom" d="M27 45h15l4-8h3l-2 12H27z" />
        </g>
      </svg>
      {variant === "full" && (
        <span
          aria-hidden="true"
          className="ex-word leading-none"
          style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 700, fontSize: (size * 43) / 64, letterSpacing: `${-1.6 / 43}em` }}
        >
          Examio
        </span>
      )}
    </span>
  );
}
