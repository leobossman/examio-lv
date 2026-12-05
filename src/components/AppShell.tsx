import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { ExamioLogo } from "@/components/ExamioLogo";
import { Home, BookOpen, Swords, Timer, User, Target, Users, Sparkles, Trophy, Clapperboard, Leaf, Gamepad2, LogOut, Moon, Sun, Bot, Layers, Flame, Zap, Menu, PanelLeftClose, PanelLeftOpen, type LucideIcon } from "lucide-react";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { learningQuery } from "@/lib/learning-query";
import { supabase } from "@/integrations/supabase/client";
import { openTutor } from "@/lib/tutor-store";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { NightLightControls } from "@/components/NightLightControls";
import { maybeNotify } from "@/lib/streak";
import { AnimatedMain, ScrollProgress } from "@/components/PageMotion";

type Item = { to: "/" | "/macibas" | "/mans-plans" | "/simulators" | "/dueli" | "/profils" | "/vecakiem" | "/cenas" | "/personiba" | "/liga" | "/isie" | "/cinas" | "/draugi"; label: string; short?: string; icon: LucideIcon; cards?: true };

const home: Item = { to: "/", label: "Sākums", icon: Home };
const study: Item = { to: "/macibas", label: "Mācības", icon: BookOpen };
const plan: Item = { to: "/mans-plans", label: "Mans plāns", short: "Plāns", icon: Target };
const sim: Item = { to: "/simulators", label: "Simulators", icon: Timer };
const duels: Item = { to: "/dueli", label: "Dueļi", icon: Swords };
const cards: Item = { to: "/macibas", label: "Kartītes", icon: Layers, cards: true };
const profile: Item = { to: "/profils", label: "Profils", icon: User };
const parents: Item = { to: "/vecakiem", label: "Vecākiem", icon: Users };
const prices: Item = { to: "/cenas", label: "Cenas", icon: Sparkles };
const persona: Item = { to: "/personiba", label: "Mana personība", short: "Personība", icon: Leaf };
const league: Item = { to: "/liga", label: "Līga", icon: Trophy };
const shorts: Item = { to: "/isie", label: "Īsie", icon: Clapperboard };
const friends: Item = { to: "/draugi", label: "Draugi", icon: Users };
const battle: Item = { to: "/cinas", label: "Klases cīņa", short: "Cīņa", icon: Gamepad2 };

const sidebarMain = [home, study, plan, shorts, sim, duels, battle, league, friends, cards, persona, profile];
const sidebarExtra = [parents, prices];
const tabs = [home, study, plan, sim];
const moreItems = [shorts, duels, battle, league, friends, cards, persona, profile, parents, prices];

/** Which item is current: Kartītes and Mācības share /macibas and differ by the "skats" search value. */
function useIsActive() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const inCards = useRouterState({ select: (s) => (s.location.search as Record<string, unknown>)["skats"] === "kartites" });
  return (item: Item) => item.to === "/macibas" ? path === "/macibas" && !!item.cards === inCards
    : item.to === "/" ? path === "/" : path === item.to || path.startsWith(`${item.to}/`);
}

function NavLink({ item, className, children, onClick }: { item: Item; className: string; children: ReactNode; onClick?: () => void }) {
  const shared = { className, title: item.label, ...(onClick ? { onClick } : {}) };
  return item.cards
    ? <Link to="/macibas" search={{ skats: "kartites" }} {...shared}>{children}</Link>
    : <Link to={item.to} {...shared}>{children}</Link>;
}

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

// collapsed state lives outside React so a page change (each page mounts its own AppShell) does not flash the wide sidebar
const COLLAPSE_KEY = "examio-sidebar";
const listeners = new Set<() => void>();
const collapseStore = {
  subscribe: (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; },
  get: () => localStorage.getItem(COLLAPSE_KEY) === "collapsed",
  set: (v: boolean) => { localStorage.setItem(COLLAPSE_KEY, v ? "collapsed" : "open"); listeners.forEach((fn) => fn()); },
};

function useSignOut() {
  const client = useQueryClient();
  const navigate = useNavigate();
  return async () => {
    await client.cancelQueries(); client.clear();
    await supabase.auth.signOut();
    navigate({ to: "/pieslegties", replace: true });
  };
}

const row = "flex h-10 w-full items-center gap-3 rounded-md border-l-[3px] border-transparent px-3 text-sm font-semibold text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground";
const rowActive = "!border-primary bg-primary-soft !text-foreground";

function Sidebar({ collapsed }: { collapsed: boolean }) {
  const { data } = useQuery({ ...learningQuery, enabled: false });
  const { dark, toggle } = useTheme();
  const signOut = useSignOut();
  const isActive = useIsActive();
  const fit = collapsed ? "justify-center !px-0" : "";
  const link = (item: Item) => {
    const active = isActive(item);
    return (
      <NavLink
        key={item.label}
        item={item}
        className={`${row} nav-row ${fit} ${active ? `${rowActive} nav-active` : ""}`}
      >
        <item.icon className={`h-5 w-5 shrink-0 ${active ? "text-primary-strong" : ""}`} strokeWidth={1.5} />
        {!collapsed && <span className="truncate">{item.label}</span>}
      </NavLink>
    );
  };
  return (
    <aside aria-label="Sānjosla" className={`no-print fixed inset-y-0 left-0 z-30 hidden flex-col border-r bg-card transition-[width] duration-200 md:flex ${collapsed ? "w-14" : "w-60"}`}>
      <div className={`flex shrink-0 items-center border-b ${collapsed ? "flex-col gap-1 py-2" : "h-16 justify-between px-4"}`}>
        <Link to="/" aria-label="Examio" className="flex min-w-0 items-center"><ExamioLogo variant={collapsed ? "mark" : "full"} size={36} animated="once" /></Link>
        <button onClick={() => collapseStore.set(!collapsed)} aria-label={collapsed ? "Izvērst sānjoslu" : "Sakļaut sānjoslu"} title={collapsed ? "Izvērst sānjoslu" : "Sakļaut sānjoslu"}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground">
          {collapsed ? <PanelLeftOpen className="h-5 w-5" strokeWidth={1.5} /> : <PanelLeftClose className="h-5 w-5" strokeWidth={1.5} />}
        </button>
      </div>
      <nav aria-label="Galvenā navigācija" className="flex-1 space-y-1 overflow-y-auto p-2">
        {sidebarMain.map(link)}
        <div className="my-2 border-t" />
        {sidebarExtra.map(link)}
      </nav>
      <div className="max-h-[50dvh] shrink-0 space-y-1 overflow-y-auto border-t p-2">
        <div className={`flex gap-3 px-3 py-2 font-mono text-xs tabular-nums text-muted-foreground ${collapsed ? "flex-col items-center !px-0" : "items-center"}`}>
          <span className="flex items-center gap-1" title="Dienas sērija"><Flame className="h-4 w-4 text-primary-strong" strokeWidth={1.5} />{data?.profile.streak ?? 0}{!collapsed && " d."}</span>
          <span className="flex items-center gap-1" title="XP kopā"><Zap className="h-4 w-4 text-primary-strong" strokeWidth={1.5} />{collapsed ? "" : `${data?.profile.xp ?? 0} XP`}</span>
        </div>
        <button onClick={toggle} title={dark ? "Gaišais režīms" : "Tumšais režīms"} className={`${row} ${fit}`}>
          {dark ? <Sun className="h-5 w-5 shrink-0" strokeWidth={1.5} /> : <Moon className="h-5 w-5 shrink-0" strokeWidth={1.5} />}
          {!collapsed && (dark ? "Gaišais režīms" : "Tumšais režīms")}
        </button>
        <NightLightControls collapsed={collapsed} />
        <button onClick={signOut} title="Iziet" className={`${row} ${fit} hover:!text-destructive`}>
          <LogOut className="h-5 w-5 shrink-0" strokeWidth={1.5} />{!collapsed && "Iziet"}
        </button>
      </div>
    </aside>
  );
}

// bottom navigation items look like notebook bookmark tabs
const bookmark = "relative flex min-w-0 flex-col items-center gap-1 rounded-t-md border border-b-0 border-t-[3px] border-transparent pb-2 pt-2 text-[11px] font-medium text-muted-foreground transition-transform duration-150";
const bookmarkActive = "-translate-y-2 !border-border !border-t-primary bg-background !text-foreground after:absolute after:inset-x-0 after:top-full after:h-2 after:bg-background";

function BottomBar() {
  const { data } = useQuery({ ...learningQuery, enabled: false });
  const { dark, toggle } = useTheme();
  const signOut = useSignOut();
  const isActive = useIsActive();
  const [open, setOpen] = useState(false);
  const sheetRow = "flex h-12 w-full items-center gap-3 rounded-md px-3 text-base font-medium hover:bg-muted";
  return (
    <nav aria-label="Galvenā navigācija" className="no-print fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 gap-1 border-t bg-muted px-1 pb-[env(safe-area-inset-bottom)] md:hidden">
      {tabs.map((item) => (
        <NavLink key={item.label} item={item} className={`${bookmark} ${isActive(item) ? bookmarkActive : ""}`}>
          <item.icon className="h-5 w-5" strokeWidth={1.5} /><span className="max-w-full truncate">{item.short ?? item.label}</span>
        </NavLink>
      ))}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <button className={`${bookmark} ${moreItems.some(isActive) ? bookmarkActive : ""}`}><Menu className="h-5 w-5" strokeWidth={1.5} />Vairāk</button>
        </SheetTrigger>
        <SheetContent side="bottom" className="max-h-[90dvh] overflow-y-auto rounded-t-md pb-[calc(env(safe-area-inset-bottom)+1rem)]">
          <SheetHeader className="text-left">
            <SheetTitle className="font-display">{data?.profile.display_name || "Vairāk"}</SheetTitle>
            <p className="flex items-center gap-4 font-mono text-xs tabular-nums text-muted-foreground">
              <span className="flex items-center gap-1"><Flame className="h-4 w-4 text-primary-strong" strokeWidth={1.5} />{data?.profile.streak ?? 0} d. sērija</span>
              <span className="flex items-center gap-1"><Zap className="h-4 w-4 text-primary-strong" strokeWidth={1.5} />{data?.profile.xp ?? 0} XP</span>
            </p>
          </SheetHeader>
          <div className="mt-4 grid gap-1">
            {moreItems.map((item) => (
              <NavLink key={item.label} item={item} onClick={() => setOpen(false)} className={`${sheetRow} ${isActive(item) ? "bg-primary-soft" : ""}`}>
                <item.icon className="h-5 w-5 text-muted-foreground" strokeWidth={1.5} />{item.label}
              </NavLink>
            ))}
            <div className="my-1 border-t" />
            <button onClick={toggle} className={sheetRow}>
              {dark ? <Sun className="h-5 w-5 text-muted-foreground" strokeWidth={1.5} /> : <Moon className="h-5 w-5 text-muted-foreground" strokeWidth={1.5} />}
              {dark ? "Gaišais režīms" : "Tumšais režīms"}
            </button>
            <NightLightControls />
            <button onClick={signOut} className={`${sheetRow} text-destructive`}><LogOut className="h-5 w-5" strokeWidth={1.5} />Iziet</button>
          </div>
        </SheetContent>
      </Sheet>
    </nav>
  );
}

function Helper() {
  return (
    <button onClick={() => openTutor()} aria-label="AI pasniedzējs" title="AI pasniedzējs"
      className="no-print fixed bottom-24 right-4 z-20 grid h-11 w-11 rotate-3 place-items-center rounded-sm border border-teal bg-teal-soft text-foreground transition-transform duration-150 hover:rotate-0 md:bottom-6">
      <Bot className="h-5 w-5" />
    </button>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const collapsed = useSyncExternalStore(collapseStore.subscribe, collapseStore.get, () => false);
  const { data: learning } = useQuery({ ...learningQuery, enabled: false });
  // evening reminder when the streak is at risk (only if the student allowed notifications)
  useEffect(() => { if (learning) maybeNotify(learning.profile.streak, learning.attempts); }, [learning]);
  return (
    <div className={`min-h-screen pb-24 transition-[padding] duration-200 md:pb-0 print:!pl-0 ${collapsed ? "md:pl-14" : "md:pl-60"}`}>
      <div aria-hidden className="contour-page" />
      <ScrollProgress />
      <Sidebar collapsed={collapsed} />
      <header className="no-print sticky top-0 z-20 flex h-14 items-center border-b bg-background px-4 md:hidden">
        <Link to="/" aria-label="Examio" className="flex items-center"><ExamioLogo size={32} animated="once" /></Link>
      </header>
      <AnimatedMain className="mx-auto max-w-[1100px] px-4 py-6 md:px-8 md:py-10">
        {children}
      </AnimatedMain>
      <Helper />
      <BottomBar />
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
