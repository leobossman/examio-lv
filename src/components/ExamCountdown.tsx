import { useEffect, useState } from "react";
import { AlarmClock } from "lucide-react";
import { nextExam, subjectLocative } from "@/lib/exam-catalog";
import type { Exam } from "@/lib/profile";

export function ExamCountdown({ exams }: { exams: Exam[] }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);
  // no chosen exam has a centralized exam date ahead → no countdown
  const next = nextExam(exams.length ? exams : [{ subject: "Matemātika" }], now ?? Date.now());
  if (!next) return null;
  const diff = now === null ? 0 : Math.max(0, next.date.getTime() - now);
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);

  return (
    <section className="mb-6 flex flex-wrap items-center gap-4 rounded-md border border-foreground bg-fire p-5 text-accent-foreground">
      <AlarmClock className="h-10 w-10 shrink-0" />
      <div className="flex-1">
        <div className="text-sm font-semibold opacity-90">Līdz eksāmenam {subjectLocative(next.subject)}</div>
        <div className="font-mono text-2xl font-bold tabular-nums md:text-3xl">{now === null ? "…" : `${days} dienas ${hours}h`}</div>
      </div>
      <div className="text-sm font-medium opacity-90">{next.date.toLocaleDateString("lv-LV", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Riga" })}{next.estimate && " (aptuvens datums)"}</div>
    </section>
  );
}
