import type { Plugin } from "vite";

export interface GoogleFontSpec {
  /** Google Fonts CSS2 family spec, e.g. "Source Serif 4:ital,opsz,wght@0,8..60,200..900;1,8..60,200..900" */
  spec: string;
  sizeAdjust?: string | { normal?: string; italic?: string };
  ascentOverride?: string;
  descentOverride?: string;
  lineGapOverride?: string;
}

interface ConfigPluginGoogleFonts {
  fonts?: GoogleFontSpec[];
  display?: "auto" | "block" | "swap" | "fallback" | "optional";
}

export const DEFAULT_GOOGLE_FONTS: GoogleFontSpec[] = [
  {
    spec: "Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900",
    sizeAdjust: "102%",
  },
  {
    spec: "Source Serif 4:ital,opsz,wght@0,8..60,200..900;1,8..60,200..900",
    sizeAdjust: {
      normal: "106%",
      italic: "102%",
    },
  },
];

const MODERN_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function injectDescriptors(css: string, font: GoogleFontSpec): string {
  return css.replace(/@font-face\s*\{([^}]*)\}/g, (_match, body: string) => {
    const isItalic = /font-style\s*:\s*italic/i.test(body);
    const sizeAdjust =
      typeof font.sizeAdjust === "string"
        ? font.sizeAdjust
        : isItalic
          ? font.sizeAdjust?.italic
          : font.sizeAdjust?.normal;

    const extra: string[] = [];
    if (sizeAdjust) extra.push(`  size-adjust: ${sizeAdjust};`);
    if (font.ascentOverride) extra.push(`  ascent-override: ${font.ascentOverride};`);
    if (font.descentOverride) extra.push(`  descent-override: ${font.descentOverride};`);
    if (font.lineGapOverride) extra.push(`  line-gap-override: ${font.lineGapOverride};`);

    if (extra.length === 0) return `@font-face {${body}}`;
    return `@font-face {${body.trimEnd()}\n${extra.join("\n")}\n}`;
  });
}

async function fetchFontCss(
  font: GoogleFontSpec,
  display: string,
): Promise<string> {
  const url = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(font.spec)}&display=${display}`;
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": MODERN_UA },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} ${res.statusText}`);
    }
    const css = await res.text();
    return injectDescriptors(css, font);
  } catch (err) {
    console.warn(`[google-fonts] Failed to fetch ${font.spec}, falling back to @import:`, err);
    return `@import url("${url}");`;
  }
}

export default function PluginGoogleFonts({
  fonts = DEFAULT_GOOGLE_FONTS,
  display = "swap",
}: ConfigPluginGoogleFonts = {}): Plugin {
  const MODULE_ID = "virtual:google-fonts.css";
  const RESOLVED_ID = `\0${MODULE_ID}`;
  let cachedCss: Promise<string> | null = null;

  return {
    name: "google-fonts-paired",
    resolveId(id) {
      if (id === MODULE_ID) return RESOLVED_ID;
    },
    async load(id) {
      if (id === RESOLVED_ID) {
        cachedCss ??= Promise.all(fonts.map((f) => fetchFontCss(f, display))).then((parts) =>
          parts.join("\n"),
        );
        return cachedCss;
      }
    },
  };
}
