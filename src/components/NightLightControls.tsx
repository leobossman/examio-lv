import { useId, useState } from "react";
import { Sunset } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { updateNightLight, useNightLight } from "@/lib/night-light";

export function NightLightControls({ collapsed = false }: { collapsed?: boolean }) {
  const settings = useNightLight();
  const [open, setOpen] = useState(false);
  const id = useId();
  const fields = <>
    <div className="flex items-center gap-3 px-3 pt-2">
      <span id={`${id}-strength`} className="text-xs text-muted-foreground">Stiprums</span>
      <Slider aria-labelledby={`${id}-strength`} min={0} max={100} step={1} value={[settings.intensity]}
        onValueChange={([intensity]) => { if (intensity !== undefined) updateNightLight({ intensity }); }} className="min-w-0 flex-1" />
      <span className="w-9 text-right font-mono text-xs tabular-nums">{settings.intensity}%</span>
    </div>
    <label className="flex cursor-pointer items-start gap-2 px-3 py-3 text-xs leading-5 text-muted-foreground">
      <Checkbox className="mt-0.5" checked={settings.automatic} onCheckedChange={(checked) => updateNightLight({ automatic: checked === true })} />
      <span>Automātiski no 20:00 līdz 7:00</span>
    </label>
  </>;
  const toggle = <Button variant="ghost" aria-label="Nakts gaisma" aria-pressed={settings.enabled}
    title="Nakts gaisma" onClick={() => updateNightLight({ enabled: !settings.enabled })}
    className="h-10 w-full justify-start gap-3 px-3 text-sm font-semibold text-muted-foreground">
    <Sunset className="h-5 w-5 shrink-0" strokeWidth={1.5} />
    <span>Nakts gaisma</span>
    <span aria-hidden="true" className={`ml-auto h-2 w-2 shrink-0 rounded-full ${settings.enabled ? "bg-primary" : "bg-muted-foreground"}`} />
  </Button>;
  if (collapsed) return <Popover open={open} onOpenChange={setOpen}>
    <PopoverTrigger asChild><Button variant="ghost" title="Nakts gaisma" aria-label="Nakts gaismas iestatījumi" className="h-10 w-full px-0">
      <Sunset className={settings.enabled ? "text-primary-strong" : "text-muted-foreground"} strokeWidth={1.5} />
    </Button></PopoverTrigger>
    <PopoverContent side="right" align="end" className="w-64 p-2">{toggle}{fields}</PopoverContent>
  </Popover>;
  return <div>{toggle}{fields}</div>;
}