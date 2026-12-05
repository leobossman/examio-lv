import { useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ComponentProps } from "react";

/**
 * Page motion for every page inside AppShell (styles live at the end of src/styles.css).
 *
 * 1. Opening a section: <AnimatedMain> turns the page's top-level blocks in one by one.
 * 2. Scrolling: cards (.card-surface, [data-reveal-item]) below the fold stay hidden until they
 *    scroll into view, then rise in with a pen stroke along the top edge. Content that mounts
 *    later (query data) is animated the same way.
 * 3. <ScrollProgress>: thin orange reading-progress line at the top of the window.
 *
 * Everything is skipped when the OS asks for reduced motion.
 */

const REVEAL_SELECTOR = ".card-surface, [data-reveal-item]";

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function AnimatedMain({ children, className = "", ...props }: ComponentProps<"main">) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    // 1) Opening a section: restart the entrance animation and number the top-level blocks.
    Array.from(root.children).forEach((el, i) =>
      (el as HTMLElement).style.setProperty("--i", String(Math.min(i, 8))),
    );
    root.classList.remove("page-enter");
    void root.offsetWidth; // reflow so the animation restarts
    root.classList.add("page-enter");

    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") return;

    // 2) Scroll reveal
    const io = new IntersectionObserver(
      (entries) => {
        let batch = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          el.style.setProperty("--d", String(Math.min(batch++, 6)));
          el.setAttribute("data-reveal", "in");
          io.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );

    const seen = new WeakSet<Element>();
    // Clear the attributes once every animation on the card (reveal + pen stroke) has finished.
    const finish = (e: AnimationEvent) => {
      const el = e.target as HTMLElement;
      if (el.getAttribute("data-reveal") !== "in" || !e.animationName.startsWith("ex-")) return;
      // Delayed animations count as "running" while they wait.
      const busy = el.getAnimations?.().some((a) => a.playState === "running");
      if (busy) return;
      el.removeAttribute("data-reveal");
      el.style.removeProperty("--d");
    };
    root.addEventListener("animationend", finish);

    const scan = (initial: boolean) => {
      root.querySelectorAll<HTMLElement>(REVEAL_SELECTOR).forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        // Nested cards move with their parent; do not animate them separately.
        if (el.parentElement?.closest(REVEAL_SELECTOR)) return;
        const inView = el.getBoundingClientRect().top < window.innerHeight * 0.92;
        if (initial && inView) return; // already shown by the page entrance
        el.setAttribute("data-reveal", "pending");
        io.observe(el);
      });
    };

    scan(true);

    // Content that mounts later (query data) gets the same treatment.
    let frame = 0;
    const mo = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => scan(false));
    });
    mo.observe(root, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(frame);
      mo.disconnect();
      io.disconnect();
      root.removeEventListener("animationend", finish);
    };
  }, [pathname]);

  return (
    <main ref={ref} className={`page-enter ${className}`} {...props}>
      {children}
    </main>
  );
}

export function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      bar.current?.style.setProperty("--p", p.toFixed(4));
      setScrolled(window.scrollY > 8);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    document.documentElement.toggleAttribute("data-scrolled", scrolled);
  }, [scrolled]);

  return <div ref={bar} aria-hidden="true" className="scroll-progress" />;
}
