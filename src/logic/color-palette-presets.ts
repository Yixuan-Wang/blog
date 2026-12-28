import type { ColorPaletteSetting } from "src/stores/color-palette";
import { DEFAULT_COLOR_PALETTE } from "src/logic/color-palette-default";

export interface NamedColorPalette extends ColorPaletteSetting {
  name: string;
}

type Lch = [number, number, number];
const p = (name: string, [l1, c1, h1]: Lch, [l2, c2, h2]: Lch): NamedColorPalette => ({
  name,
  one: { mode: "oklch", l: l1, c: c1, h: h1 },
  two: { mode: "oklch", l: l2, c: c2, h: h2 },
});

export const spectrumColorPalettes: NamedColorPalette[] = [
  p("Flame", [0.58, 0.15, 24], [0.72, 0.165, 55]),
  p("Honey", [0.7701, 0.15, 57.1], [0.8222, 0.165, 80.91]),
  p("Chloroplast", [0.5676, 0.138, 148.33], [0.6626, 0.163, 170.23]),
  p("Ocean", [0.465, 0.165, 258], [0.6967, 0.185, 237]),
  p("Dream", [0.3875, 0.159, 273.84], [0.6138, 0.189, 296.66]),
  p("Rock", [0.512, 0.056, 220], [0.55, 0.065, 160]),
];

export const silhouetteColorPalette = p("Silhouette", [0.3211, 0, 0], [0.8975, 0, 0]);

export const duotoneColorPalettes: NamedColorPalette[] = [
  p("Lichen", [0.5, 0.095, 120], [0.68, 0.155, 57.4]),
  p("Brisk", [0.78, 0.16, 131.5], [0.48, 0.135, 234.5]),
  p("Briar", [0.48, 0.12, 150], [0.72, 0.16, 345]),
  p("Seal", [0.48, 0.065, 245], [0.58, 0.175, 28]),
  { name: "Harbor", ...DEFAULT_COLOR_PALETTE },
  p("Dusk", [0.52, 0.145, 280], [0.7, 0.165, 62]),
  p("Genesis", [0.5, 0.16, 304.5], [0.8, 0.17, 139]),
];
