/** Draws shareable PNGs on a canvas in the browser (Instagram story 1080×1920, badge 1080×1080). */

const BG = "#1C1B20",
  CARD = "#25242A",
  ORANGE = "#F58A54",
  CREAM = "#F5F0E7",
  MUTED = "#B9B5BD",
  INK = "#221E1C";
const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "'IBM Plex Sans', system-ui, sans-serif";

function logo(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  const s = size / 64;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = ORANGE;
  ctx.beginPath();
  ctx.roundRect(1, 1, 62, 62, 10);
  ctx.fill();
  ctx.fillStyle = INK;
  for (const d of [
    "M17 15h15v3l-4 1v26l4 1v3H17v-3l4-1V19l-4-1z",
    "M27 15h21l-2 11h-3l-1-7H27z",
    "M27 29h10l2-4h3v14h-3l-2-5H27z",
    "M27 45h15l4-8h3l-2 12H27z",
  ])
    ctx.fill(new Path2D(d));
  ctx.restore();
  ctx.fillStyle = CREAM;
  ctx.font = `700 ${size * 0.67}px ${SERIF}`;
  ctx.textBaseline = "middle";
  ctx.fillText("Examio", x + size * 1.22, y + size / 2 + 2);
}

function wrap(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  max: number,
  line: number,
) {
  const words = text.split(" ");
  let row = "";
  for (const w of words) {
    const test = row ? `${row} ${w}` : w;
    if (ctx.measureText(test).width > max && row) {
      ctx.fillText(row, x, y);
      y += line;
      row = w;
    } else row = test;
  }
  if (row) ctx.fillText(row, x, y);
  return y + line;
}

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("Canvas nav pieejams.");
  return { c, ctx };
}

const toBlob = (c: HTMLCanvasElement) =>
  new Promise<Blob>((ok, no) =>
    c.toBlob((b) => (b ? ok(b) : no(new Error("Neizdevās izveidot attēlu."))), "image/png"),
  );

export async function personaStory(p: {
  name: string | null;
  emoji: string;
  title: string;
  description: string;
  stats: string[];
  element?: string | null;
}) {
  const { c, ctx } = canvas(1080, 1920);
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, 1080, 1920);
  const glow = ctx.createRadialGradient(540, 700, 50, 540, 700, 700);
  glow.addColorStop(0, "rgba(245,138,84,0.35)");
  glow.addColorStop(1, "rgba(245,138,84,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1080, 1920);
  logo(ctx, 90, 110, 96);
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = MUTED;
  ctx.font = `500 40px ${SANS}`;
  ctx.fillText(p.name ? `${p.name} mācību personība` : "Mana mācību personība", 540, 400);
  ctx.font = `260px ${SANS}`;
  ctx.fillText(p.emoji, 540, 720);
  ctx.fillStyle = ORANGE;
  ctx.font = `700 110px ${SERIF}`;
  ctx.fillText(p.title, 540, 880);
  ctx.fillStyle = CREAM;
  ctx.font = `400 44px ${SANS}`;
  let y = wrap(ctx, p.description, 540, 970, 860, 60);
  if (p.element) {
    ctx.fillStyle = MUTED;
    ctx.font = `500 40px ${SANS}`;
    ctx.fillText(p.element, 540, y + 10);
    y += 70;
  }
  y = Math.max(y + 40, 1260);
  for (const s of p.stats.slice(0, 3)) {
    ctx.fillStyle = CARD;
    ctx.beginPath();
    ctx.roundRect(110, y, 860, 130, 28);
    ctx.fill();
    ctx.fillStyle = CREAM;
    ctx.font = `500 40px ${SANS}`;
    wrap(ctx, s, 540, y + 78, 800, 46);
    y += 155;
  }
  ctx.fillStyle = MUTED;
  ctx.font = `500 36px ${SANS}`;
  ctx.fillText("Uzzini savu → examio-lv.lovable.app", 540, 1830);
  return toBlob(c);
}

export async function badgeImage(b: { emoji: string; name: string; hint: string }) {
  const { c, ctx } = canvas(1080, 1080);
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, 1080, 1080);
  ctx.fillStyle = CARD;
  ctx.beginPath();
  ctx.arc(540, 450, 240, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = ORANGE;
  ctx.lineWidth = 14;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.font = `220px ${SANS}`;
  ctx.fillStyle = CREAM;
  ctx.fillText(b.emoji, 540, 530);
  ctx.fillStyle = ORANGE;
  ctx.font = `700 80px ${SERIF}`;
  ctx.fillText(b.name, 540, 820);
  ctx.fillStyle = MUTED;
  ctx.font = `400 40px ${SANS}`;
  wrap(ctx, b.hint, 540, 890, 860, 50);
  logo(ctx, 395, 960, 64);
  return toBlob(c);
}

/** Opens the share sheet where supported, otherwise downloads the file. */
export async function shareOrDownload(blob: Blob, filename: string, text: string) {
  const file = new File([blob], filename, { type: "image/png" });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.share && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], text });
      return;
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
