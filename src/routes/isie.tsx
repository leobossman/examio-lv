import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Heart, Share2, Bookmark } from "lucide-react";
import { learningQuery } from "@/lib/learning-query";
import { examSelections } from "@/lib/task-scope";
import {
  feedFor,
  loadShortsState,
  saveShortsState,
  subjectGradient,
  type Short,
} from "@/lib/shorts";
import { rigaDay } from "@/lib/riga-day";

export const Route = createFileRoute("/isie")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Īsie — CE skaidrojumi minūtē | Examio" },
      {
        name: "description",
        content:
          "Īsi, ātri CE skaidrojumi TikTok stilā: matemātika, fizika, ķīmija, bioloģija, valodas un vēsture.",
      },
      { property: "og:title", content: "Īsie skaidrojumi | Examio" },
      { property: "og:description", content: "Iemācies CE tēmu minūtē." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Shorts,
});

function Shorts() {
  const { data } = useQuery(learningQuery);
  const subjectKey = data?.profile
    ? [...new Set(examSelections(data.profile.exams).map((e) => e.subject))].join("|")
    : "";
  const subjects = useMemo(() => (subjectKey ? subjectKey.split("|") : null), [subjectKey]);
  const [filter, setFilter] = useState<string | null>(null);
  const feed = useMemo(() => feedFor(filter ? [filter] : subjects, rigaDay()), [filter, subjects]);
  const [state, setState] = useState(() => ({ liked: [] as string[], seen: [] as string[] }));
  useEffect(() => setState(loadShortsState()), []);
  const update = (fn: (s: typeof state) => typeof state) =>
    setState((s) => {
      const n = fn(s);
      saveShortsState(n);
      return n;
    });
  const allSubjects = [...new Set(feedFor(subjects, "x").map((s) => s.subject))];

  return (
    <div className="fixed inset-0 z-40 bg-black text-white">
      <div className="absolute inset-x-0 top-0 z-20 flex items-center gap-2 overflow-x-auto bg-gradient-to-b from-black/70 to-transparent p-3">
        <Link
          to="/"
          aria-label="Atpakaļ"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/15"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <button
          onClick={() => setFilter(null)}
          className={`shrink-0 rounded-full px-3 py-1 text-sm ${!filter ? "bg-white text-black" : "bg-white/15"}`}
        >
          Visi
        </button>
        {allSubjects.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`shrink-0 rounded-full px-3 py-1 text-sm ${filter === s ? "bg-white text-black" : "bg-white/15"}`}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="h-full snap-y snap-mandatory overflow-y-scroll">
        {feed.map((s) => (
          <ShortCard
            key={`${filter}-${s.id}`}
            s={s}
            liked={state.liked.includes(s.id)}
            onLike={() =>
              update((st) => ({
                ...st,
                liked: st.liked.includes(s.id)
                  ? st.liked.filter((x) => x !== s.id)
                  : [...st.liked, s.id],
              }))
            }
            onSeen={() =>
              update((st) =>
                st.seen.includes(s.id) ? st : { ...st, seen: [...st.seen, s.id].slice(-500) },
              )
            }
          />
        ))}
        <div className="grid h-full snap-start place-items-center p-6 text-center">
          <div>
            <div className="text-6xl">🎉</div>
            <p className="mt-3 text-xl font-bold">Visi īsie apskatīti!</p>
            <p className="mt-1 text-white/70">Tagad nostiprini zināšanas ar uzdevumiem.</p>
            <Link
              to="/mans-plans"
              className="mt-4 inline-block rounded-lg bg-[#F58A54] px-5 py-2 font-bold text-black"
            >
              Uz uzdevumiem
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function ShortCard({
  s,
  liked,
  onLike,
  onSeen,
}: {
  s: Short;
  liked: boolean;
  onLike: () => void;
  onSeen: () => void;
}) {
  const ref = useRef<HTMLElement>(null);
  const [slide, setSlide] = useState(0);
  const [visible, setVisible] = useState(false);
  const [pick, setPick] = useState<string | null>(null);
  const total = s.slides.length + 1; // last step is the quiz
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setVisible(!!e?.isIntersecting);
        if (e?.isIntersecting) onSeen();
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // stories-style auto advance through the text slides while visible
  useEffect(() => {
    if (!visible || slide >= s.slides.length) return;
    const t = setTimeout(
      () => setSlide((x) => Math.min(x + 1, s.slides.length)),
      4500 + s.slides[slide]!.length * 25,
    );
    return () => clearTimeout(t);
  }, [visible, slide, s.slides]);
  useEffect(() => {
    if (!visible) {
      setSlide(0);
      setPick(null);
    }
  }, [visible]);
  const go = (d: number) => setSlide((x) => Math.max(0, Math.min(total - 1, x + d)));
  const share = async () => {
    const text = `${s.emoji} ${s.title} — Examio īsie`;
    try {
      if (navigator.share)
        await navigator.share({ title: s.title, text, url: `${location.origin}/isie` });
      else await navigator.clipboard.writeText(`${text} ${location.origin}/isie`);
    } catch {
      /* cancelled */
    }
  };
  return (
    <section
      ref={ref}
      className="relative h-full snap-start overflow-hidden"
      style={{ background: subjectGradient(s.subject) }}
      aria-label={s.title}
    >
      <div className="absolute inset-x-3 top-16 z-10 flex gap-1">
        {Array.from({ length: total }, (_, i) => (
          <div key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-white/30">
            <div
              className={`h-full bg-white transition-all duration-300 ${i <= slide ? "w-full" : "w-0"}`}
            />
          </div>
        ))}
      </div>
      {/* tap zones: left = back, right = next (only on text slides) */}
      {slide < s.slides.length && (
        <>
          <button
            aria-label="Iepriekšējais"
            className="absolute inset-y-0 left-0 z-[5] w-1/3"
            onClick={() => go(-1)}
          />
          <button
            aria-label="Nākamais"
            className="absolute inset-y-0 right-0 z-[5] w-2/3"
            onClick={() => go(1)}
          />
        </>
      )}
      <div className="mx-auto flex h-full max-w-lg flex-col justify-center pl-6 pr-20 sm:px-6 pb-24 pt-24">
        <div className="text-sm font-semibold uppercase tracking-wide text-white/80">
          {s.subject} · {s.topic}
        </div>
        <h2 className="mt-2 font-display text-3xl font-bold leading-tight">
          {s.emoji} {s.title}
        </h2>
        {slide < s.slides.length ? (
          <p key={slide} className="short-slide mt-8 text-2xl font-medium leading-snug">
            {s.slides[slide]}
          </p>
        ) : (
          <div className="relative z-10 mt-8">
            <p className="text-xl font-bold">🧠 Pārbaudi sevi</p>
            <p className="mt-2 text-lg">{s.quiz.question}</p>
            <div className="mt-4 grid gap-2">
              {s.quiz.options.map((o) => {
                const state = pick
                  ? o === s.quiz.answer
                    ? "bg-emerald-400 text-black"
                    : o === pick
                      ? "bg-red-400 text-black"
                      : "bg-white/10 opacity-70"
                  : "bg-white/15 hover:bg-white/25";
                return (
                  <button
                    key={o}
                    disabled={!!pick}
                    onClick={() => setPick(o)}
                    className={`rounded-xl px-4 py-3 text-left font-medium transition ${state}`}
                  >
                    {o}
                  </button>
                );
              })}
            </div>
            {pick && (
              <p className="mt-3 font-semibold">
                {pick === s.quiz.answer ? "Pareizi! 🔥" : `Gandrīz! Pareizi: ${s.quiz.answer}`}
              </p>
            )}
            <button
              onClick={() => {
                setSlide(0);
                setPick(null);
              }}
              className="mt-4 text-sm text-white/80 underline"
            >
              Skatīt vēlreiz
            </button>
          </div>
        )}
      </div>
      <div className="absolute bottom-24 right-3 z-10 flex flex-col items-center gap-5">
        <button
          onClick={onLike}
          aria-label="Patīk"
          aria-pressed={liked}
          className="flex flex-col items-center text-xs"
        >
          <Heart className={`h-8 w-8 ${liked ? "fill-red-500 text-red-500" : ""}`} />
          {liked ? "Patīk" : ""}
        </button>
        <Link
          to="/macibas"
          search={{ prieksmets: s.subject }}
          aria-label="Uzdevumi šajā priekšmetā"
          className="flex flex-col items-center text-xs"
        >
          <Bookmark className="h-8 w-8" />
          Uzdevumi
        </Link>
        <button
          onClick={share}
          aria-label="Dalīties"
          className="flex flex-col items-center text-xs"
        >
          <Share2 className="h-8 w-8" />
          Dalīties
        </button>
      </div>
      {slide < s.slides.length && (
        <div className="absolute inset-x-0 bottom-8 text-center text-xs text-white/70">
          Pieskaries, lai turpinātu · velc uz augšu nākamajam
        </div>
      )}
    </section>
  );
}
