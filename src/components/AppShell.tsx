import { Link, useNavigate } from "@tanstack/react-router";
import { Home, BookOpen, Swords, Timer, User, Target, Users, Sparkles, LogOut, Moon, Sun, ChevronDown, Bot, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { learningQuery } from "@/lib/learning-query";
import { supabase } from "@/integrations/supabase/client";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const nav = [
  { to: "/", label: "Sākums", icon: Home },
  { to: "/macibas", label: "Mācības", icon: BookOpen },
  { to: "/simulators", label: "Simulators", icon: Timer },
  { to: "/dueli", label: "Dueļi", icon: Swords },
] as const;

function useTheme() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const d = localStorage.getItem("examio-theme") === "dark";
    setDark(d);
    document.documentElement.classList.toggle("dark", d);
  }, []);
  const toggle = () => {
    const d = !dark;
    setDark(d);
    document.documentElement.classList.toggle("dark", d);
    localStorage.setItem("examio-theme", d ? "dark" : "light");
  };
  return { dark, toggle };
}

function ProfileMenu({ trigger, side = "bottom" }: { trigger: ReactNode; side?: "top" | "bottom" }) {
  const { data } = useQuery({ ...learningQuery, enabled: false });
  const { dark, toggle } = useTheme();
  const client = useQueryClient();
  const navigate = useNavigate();
  const signOut = async () => {
    await client.cancelQueries(); client.clear();
    await supabase.auth.signOut();
    navigate({ to: "/pieslegties", replace: true });
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent side={side} align="end" className="w-60 p-2">
        <DropdownMenuLabel className="font-display">
          {data?.profile.display_name || "Mans profils"}
          <div className="font-mono text-xs font-normal text-muted-foreground">🔥 {data?.profile.streak ?? 0} dienas · {data?.profile.xp ?? 0} XP</div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild><Link to="/profils"><User /> Profila iestatījumi</Link></DropdownMenuItem>
        <DropdownMenuItem asChild><Link to="/mans-plans"><Target /> Mans plāns</Link></DropdownMenuItem>
        <DropdownMenuItem asChild><Link to="/macibas"><Timer /> Fokusa taimeris</Link></DropdownMenuItem>
        <DropdownMenuItem asChild><Link to="/vecakiem"><Users /> Vecākiem</Link></DropdownMenuItem>
        <DropdownMenuItem asChild><Link to="/cenas"><Sparkles /> Cenas</Link></DropdownMenuItem>
        <DropdownMenuItem onSelect={(e) => { e.preventDefault(); toggle(); }}>
          {dark ? <Sun /> : <Moon />} {dark ? "Gaišais režīms" : "Tumšais režīms"}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={signOut} className="text-destructive focus:text-destructive"><LogOut /> Iziet</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Helper() {
  const [open, setOpen] = useState(false);
  return (
    <div className="no-print fixed bottom-24 right-4 z-20 md:bottom-6">
      {open && (
        <div className="mb-2 w-64 -rotate-1 rounded-sm border border-teal bg-teal-soft p-4 text-sm text-foreground">
          <div className="mb-1 flex items-center justify-between font-display font-semibold">AI pasniedzējs
            <button onClick={() => setOpen(false)} aria-label="Aizvērt" className="rounded-sm p-1 hover:bg-card"><X className="h-4 w-4" /></button>
          </div>
          <p>Kļūdījies uzdevumā? Spied „Paskaidro vēlreiz”, un es paskaidrošu vienkāršāk.</p>
          <Link to="/macibas" className="mt-3 inline-block font-semibold underline underline-offset-4">Uz mācībām →</Link>
        </div>
      )}
      <button onClick={() => setOpen((o) => !o)} aria-label="AI pasniedzējs"
        className="ml-auto grid h-11 w-11 rotate-3 place-items-center rounded-sm border border-teal bg-teal-soft text-foreground transition-transform duration-150 hover:rotate-0">
        <Bot className="h-5 w-5" />
      </button>
    </div>
  );
}

// bottom navigation items look like notebook bookmark tabs
const bookmark = "relative flex flex-col items-center gap-1 rounded-t-md border border-b-0 border-t-[3px] border-transparent pb-2 pt-2 text-[11px] font-medium text-muted-foreground transition-transform duration-150";

export function AppShell({ children }: { children: ReactNode }) {
  const { data } = useQuery({ ...learningQuery, enabled: false });
  const initials = data?.profile.display_name?.slice(0, 2).toUpperCase() || <User className="h-4 w-4" />;
  return (
    <div className="min-h-screen pb-24 md:pb-0">
      <header className="sticky top-0 z-30 border-b bg-background">
        <div className="mx-auto grid h-16 max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 md:flex">
          <div className="flex min-w-0 items-center gap-3">
            <Link to="/" className="flex shrink-0 items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-md border border-foreground bg-primary font-display font-bold text-primary-foreground">E</span>
              <span className="font-display text-lg font-bold">Examio</span>
            </Link>
          </div>
          <nav className="mx-auto hidden gap-1 md:flex">
            {nav.map((n) => (
              <Link key={n.to} to={n.to} activeOptions={{ exact: n.to === "/" }}
                className="border-b-2 border-transparent px-4 py-2 text-sm font-semibold text-muted-foreground transition-colors duration-150 hover:text-foreground"
                activeProps={{ className: "!border-primary !text-foreground" }}>
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="hidden md:block">
            <ProfileMenu trigger={
              <button aria-label="Profila izvēlne" className="flex items-center gap-1 rounded-md border bg-card py-1 pl-1 pr-2 hover:border-primary">
                <span className="grid h-8 w-8 place-items-center rounded-md bg-primary-soft text-xs font-bold">{initials}</span>
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              </button>
            } />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 md:py-10">{children}</main>
      <Helper />
      <nav aria-label="Galvenā navigācija" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 gap-1 border-t bg-muted px-1 pb-[env(safe-area-inset-bottom)] md:hidden">
        {nav.map((n) => (
          <Link key={n.to} to={n.to} activeOptions={{ exact: n.to === "/" }}
            className={bookmark}
            activeProps={{ className: "-translate-y-2 !border-border !border-t-primary bg-background !text-foreground after:absolute after:inset-x-0 after:top-full after:h-2 after:bg-background" }}>
            <n.icon className="h-5 w-5" />{n.label}
          </Link>
        ))}
        <ProfileMenu side="top" trigger={
          <button className={bookmark}>
            <User className="h-5 w-5" />Profils
          </button>
        } />
      </nav>
    </div>
  );
}

export function PageTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-8">
      <h1 className="text-2xl font-bold md:text-3xl">{title}</h1>
      {sub && <p className="mt-2 text-muted-foreground">{sub}</p>}
    </div>
  );
}
