import { BACKDROP_THEMES, COAT_SWATCHES, getDogArchetype, type DogProfile } from "@/app/lib/dog-types";

export function matchSwatchFromColor(r: number, g: number, b: number): { coat: string; shade: string; label: string } {
  let best = COAT_SWATCHES[2];
  let bestDist = Infinity;
  for (const s of COAT_SWATCHES) {
    const sr = parseInt(s.coat.slice(1, 3), 16);
    const sg = parseInt(s.coat.slice(3, 5), 16);
    const sb = parseInt(s.coat.slice(5, 7), 16);
    const dist = (r - sr) ** 2 * 0.3 + (g - sg) ** 2 * 0.59 + (b - sb) ** 2 * 0.11;
    if (dist < bestDist) {
      bestDist = dist;
      best = s;
    }
  }
  return best;
}

export function sampleCoatPaletteFromFile(file: File): Promise<{ coat: string; shade: string; label: string }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = document.createElement("img");
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = 32;
        canvas.height = 32;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) throw new Error("Canvas unavailable.");
        const size = Math.min(img.naturalWidth, img.naturalHeight) * 0.45;
        ctx.drawImage(img, (img.naturalWidth - size) / 2, (img.naturalHeight - size) / 2, size, size, 0, 0, 32, 32);
        const { data } = ctx.getImageData(0, 0, 32, 32);
        let r = 0, g = 0, b = 0;
        const px = data.length / 4;
        for (let i = 0; i < data.length; i += 4) { r += data[i]; g += data[i + 1]; b += data[i + 2]; }
        resolve(matchSwatchFromColor(r / px, g / px, b / px));
      } catch (err) {
        reject(err);
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Could not read image.")); };
    img.src = url;
  });
}

export async function drawKeepsakeFromSvgElement(
  profile: DogProfile,
  quote: string,
  svgEl: SVGSVGElement | null,
  bondStats?: { boops: number; treats: number; wins: number },
): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 675;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not available");

  const theme = BACKDROP_THEMES[profile.appearance.backdrop] ?? BACKDROP_THEMES.blush;
  const archetype = getDogArchetype(profile.personality);

  // Warm ivory gallery paper with thin inner border
  ctx.fillStyle = "#FAF7EE";
  ctx.fillRect(0, 0, 1200, 675);
  ctx.strokeStyle = "#E2DCCD";
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, 1152, 627);

  // Right themed circle card
  ctx.fillStyle = theme.bg;
  ctx.beginPath();
  ctx.arc(918, 338, 250, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = theme.dark ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.58)";
  ctx.beginPath();
  ctx.arc(918, 338, 192, 0, Math.PI * 2);
  ctx.fill();

  // Accent square
  ctx.fillStyle = "#1E7CC5";
  ctx.fillRect(1082, 92, 26, 26);
  ctx.fillStyle = "#EBB538";
  ctx.fillRect(1114, 112, 14, 14);

  if (svgEl) {
    const clone = svgEl.cloneNode(true) as SVGSVGElement;
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("width", "390");
    clone.setAttribute("height", "390");
    const serialized = new XMLSerializer().serializeToString(clone);
    const svgBlob = new Blob([serialized], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    try {
      const img = await loadImage(url);
      ctx.drawImage(img, 723, 143, 390, 390);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  // Minimalist logo mark in top-left corner
  ctx.fillStyle = "#1E7CC5";
  ctx.fillRect(72, 74, 14, 14);
  ctx.fillStyle = "#1C1B19";
  ctx.font = "700 18px Arial, sans-serif";
  ctx.fillText("IF DOGS COULD TALK  ·  KEEPSAKE", 98, 87);

  const name = (profile.name || "Good Dog");
  let size = 84;
  ctx.font = `600 ${size}px Georgia, serif`;
  while (ctx.measureText(name).width > 560 && size > 46) {
    size -= 4;
    ctx.font = `600 ${size}px Georgia, serif`;
  }
  ctx.fillStyle = "#1C1B19";
  ctx.fillText(name, 72, 188, 560);

  ctx.fillStyle = "#1E7CC5";
  ctx.font = "600 18px Arial, sans-serif";
  ctx.fillText(`${archetype.title}${profile.breedOrTag ? ` · ${profile.breedOrTag}` : ""}`, 74, 224, 560);

  ctx.fillStyle = "#3A352F";
  ctx.font = "italic 29px Georgia, serif";
  const words = quote.replace(/\*[^*]+\*/g, "").trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const w of words) {
    const next = current ? `${current} ${w}` : w;
    if (ctx.measureText(next).width > 540 && current) { lines.push(current); current = w; }
    else current = next;
  }
  if (current) lines.push(current);
  lines.slice(0, 4).forEach((ln, i) => ctx.fillText(ln, 74, 294 + i * 42, 540));

  // Stat bars
  const stats = [
    ["GOOFY", profile.personality.goofy],
    ["CALM", profile.personality.calm],
    ["VELCRO", profile.personality.clingy],
    ["FOODIE", profile.personality.foodie],
  ] as const;
  stats.forEach(([label, val], idx) => {
    const x = 74 + idx * 134;
    ctx.fillStyle = "#666057";
    ctx.font = "700 12px Arial, sans-serif";
    ctx.fillText(label, x, 496);
    ctx.fillStyle = "#E6E0D2";
    ctx.fillRect(x, 506, 112, 8);
    ctx.fillStyle = "#1E7CC5";
    ctx.fillRect(x, 506, Math.max(12, (val / 4) * 112), 8);
  });

  if (bondStats && (bondStats.boops + bondStats.treats + bondStats.wins > 0)) {
    ctx.fillStyle = "#666057";
    ctx.font = "600 15px Arial, sans-serif";
    ctx.fillText(`${bondStats.boops} boops  ·  ${bondStats.treats} treats  ·  ${bondStats.wins} games won`, 74, 548);
  }

  ctx.fillStyle = "#1C1B19";
  ctx.fillRect(74, 574, 214, 42);
  ctx.fillStyle = "#FAF7EE";
  ctx.font = "700 15px Arial, sans-serif";
  ctx.fillText(profile.presence === "memory" ? "ALWAYS REMEMBERED" : "BEST FRIEND", 96, 600);

  ctx.fillStyle = "#666057";
  ctx.font = "500 16px Arial, sans-serif";
  ctx.fillText("Private in browser · made with love", 308, 600);

  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Export failed"))), "image/png");
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = document.createElement("img");
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Snapshot load failed"));
    img.src = src;
  });
}
