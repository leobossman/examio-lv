/** Ctrl+K (⌘K) quick search over pages, the student's subjects and their topics. */
import { useEffect, useMemo } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, Hash, type LucideIcon } from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { learningQuery } from "@/lib/learning-query";

export type SearchPage = { label: string; icon: LucideIcon; go: () => void };

export function QuickSearch({
  open,
  onOpenChange,
  pages,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  pages: SearchPage[];
}) {
  const navigate = useNavigate();
  // topics come from the learning data most pages already loaded; it is fetched only if the cache is empty
  const { data } = useQuery({ ...learningQuery, enabled: open });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  const bySubject = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const t of data?.tasks ?? [])
      map.set(t.subject, (map.get(t.subject) ?? new Set()).add(t.topic));
    return [...map].map(([subject, topics]) => ({
      subject,
      topics: [...topics].sort((a, b) => a.localeCompare(b, "lv")),
    }));
  }, [data]);

  const go = (fn: () => void) => {
    onOpenChange(false);
    fn();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden p-0 sm:max-w-lg">
        <DialogTitle className="sr-only">Meklēt</DialogTitle>
        <DialogDescription className="sr-only">Meklē tēmu, priekšmetu vai lapu</DialogDescription>
        <Command loop className="[&_[cmdk-input]]:h-12 [&_[cmdk-item]]:py-2.5">
          <CommandInput placeholder="Meklē tēmu, priekšmetu vai lapu…" />
          <CommandList className="max-h-[min(420px,60dvh)]">
            <CommandEmpty>Nekas netika atrasts.</CommandEmpty>
            <CommandGroup heading="Lapas">
              {pages.map((p) => (
                <CommandItem key={p.label} value={`lapa ${p.label}`} onSelect={() => go(p.go)}>
                  <p.icon strokeWidth={1.5} />
                  {p.label}
                </CommandItem>
              ))}
            </CommandGroup>
            {bySubject.map(({ subject, topics }) => (
              <CommandGroup key={subject} heading={subject}>
                <CommandItem
                  value={`priekšmets ${subject}`}
                  onSelect={() =>
                    go(() => navigate({ to: "/macibas", search: { prieksmets: subject } }))
                  }
                >
                  <BookOpen strokeWidth={1.5} />
                  {subject}
                  <span className="ml-auto text-xs text-muted-foreground">priekšmets</span>
                </CommandItem>
                {topics.map((topic) => (
                  <CommandItem
                    key={topic}
                    value={`${topic} ${subject}`}
                    onSelect={() =>
                      go(() =>
                        navigate({ to: "/macibas", search: { prieksmets: subject, tema: topic } }),
                      )
                    }
                  >
                    <Hash strokeWidth={1.5} />
                    <span className="truncate">{topic}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
