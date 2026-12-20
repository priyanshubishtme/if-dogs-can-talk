type CoatPalette = {
  coat: string;
  shade: string;
};

const palettes: Array<{ match: RegExp; colors: CoatPalette }> = [
  { match: /\b(?:black|charcoal|dark)\b/i, colors: { coat: "#62534D", shade: "#463A36" } },
  { match: /\b(?:white|cream|ivory)\b/i, colors: { coat: "#F0C982", shade: "#D9A665" } },
  { match: /\b(?:gold|golden|yellow|tan)\b/i, colors: { coat: "#E9BD77", shade: "#D09E5D" } },
  { match: /\b(?:brown|chocolate|rust)\b/i, colors: { coat: "#A8754E", shade: "#8D5E45" } },
];

function chooseCoatPalette(image: HTMLImageElement, description: string): CoatPalette {
  const describedColor = palettes.find((palette) => palette.match.test(description));
  if (describedColor) return describedColor.colors;

  const sample = document.createElement("canvas");
  sample.width = 24;
  sample.height = 24;
  const context = sample.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("Canvas is not available in this browser.");

  const cropSize = Math.min(image.naturalWidth, image.naturalHeight) * 0.42;
  const cropX = (image.naturalWidth - cropSize) / 2;
  const cropY = (image.naturalHeight - cropSize) / 2;
  context.drawImage(image, cropX, cropY, cropSize, cropSize, 0, 0, sample.width, sample.height);

  const { data } = context.getImageData(0, 0, sample.width, sample.height);
  let red = 0;
  let green = 0;
  let blue = 0;

  for (let index = 0; index < data.length; index += 4) {
    red += data[index];
    green += data[index + 1];
    blue += data[index + 2];
  }

  const pixels = data.length / 4;
  const averageRed = red / pixels;
  const averageGreen = green / pixels;
  const averageBlue = blue / pixels;
  const brightness = averageRed * 0.299 + averageGreen * 0.587 + averageBlue * 0.114;

  if (brightness < 76) return palettes[0].colors;
  if (brightness > 205) return palettes[1].colors;
  if (averageRed > averageBlue * 1.15 && brightness > 132) return palettes[2].colors;
  return palettes[3].colors;
}

function makeDogSvg({ coat, shade }: CoatPalette): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 420">
    <ellipse cx="218" cy="370" fill="#C5A994" opacity=".24" rx="112" ry="15"/>
    <path d="M288 257c43-6 59-31 63-65 3-21 17-28 29-19 13 10 5 35-2 49-18 34-48 54-84 54" fill="${coat}" stroke="#3B302A" stroke-linecap="round" stroke-linejoin="round" stroke-width="5"/>
    <path d="M359 187c5 7 11 11 19 13" fill="none" stroke="${shade}" stroke-linecap="round" stroke-width="3"/>
    <path d="M145 225c-33 10-48 41-45 82l4 55c1 10 9 16 19 15l10-1c9-1 14-7 14-16l3-40 20 2-1 41c0 10 7 15 16 15h13c9 0 15-6 16-15l4-40h28l4 41c1 9 7 14 16 14h12c9 0 15-6 15-15l1-59c1-39-15-66-43-76Z" fill="${coat}" stroke="#3B302A" stroke-linejoin="round" stroke-width="5"/>
    <path d="M145 264c24 18 82 25 133 1" fill="none" stroke="#CF4A3F" stroke-linecap="round" stroke-width="15"/>
    <path d="m219 268-7 12 13 8 11-11-8-10" fill="${shade}" stroke="#3B302A" stroke-linejoin="round" stroke-width="3"/>
    <path d="M153 190c-9 11-21 17-33 17-20 1-28-19-22-43 7-26 26-40 45-37" fill="${shade}" stroke="#3B302A" stroke-linejoin="round" stroke-width="5"/>
    <path d="M270 187c8 11 20 18 32 17 20-2 26-23 18-46-9-25-29-38-48-34" fill="${shade}" stroke="#3B302A" stroke-linejoin="round" stroke-width="5"/>
    <path d="M117 174c0-57 39-94 94-94 58 0 94 40 94 99 0 55-38 94-94 94-53 0-94-40-94-99Z" fill="${coat}" stroke="#3B302A" stroke-linejoin="round" stroke-width="5"/>
    <path d="M164 184c9-9 20-10 29-1m36-1c10-8 21-7 29 2m-73 35c15 13 31 14 47 0" fill="none" stroke="#3B302A" stroke-linecap="round" stroke-width="5"/>
    <path d="M194 204c6-7 18-8 25-1l-2 12c-7 7-16 7-22 0Z" fill="#3B302A"/>
    <path d="M129 147c15-30 39-47 70-49m51 6c20 7 36 22 45 42M128 232c4 11 10 20 17 27m142-33c-4 12-10 21-18 28M176 309c-4 20-4 35-3 49m64-49 2 47m42-47 2 51" fill="none" stroke="${shade}" stroke-linecap="round" stroke-width="3"/>
    <path d="M176 360c-9 8-20 10-33 8m99-7c-9 7-20 9-33 7m93-1c-10 7-21 8-33 5" fill="none" stroke="#3B302A" stroke-linecap="round" stroke-width="4"/>
  </svg>`;
}

function toDataUrl(palette: CoatPalette): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(makeDogSvg(palette))}`;
}

export function defaultDogIllustration(): string {
  return toDataUrl({ coat: "#E9BD77", shade: "#D09E5D" });
}

export function makeIllustration(file: File, description = ""): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      try {
        const palette = chooseCoatPalette(image, description);
        resolve(toDataUrl(palette));
      } catch (error) {
        reject(error);
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("The selected image could not be opened."));
    };

    image.src = objectUrl;
  });
}
