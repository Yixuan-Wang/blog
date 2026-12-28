<script lang="ts">
  import { colorPalette, type ColorOklch } from "src/stores/color-palette";
  import type { NamedColorPalette } from "src/logic/color-palette-presets";

  let { palette }: { palette: NamedColorPalette } = $props();

  const same = (a: ColorOklch, b: ColorOklch) =>
    Math.abs(a.l - b.l) < 0.002 && Math.abs(a.c - b.c) < 0.002 && Math.abs(a.h - b.h) < 0.002;
  const css = (c: ColorOklch) => `oklch(${c.l} ${c.c} ${c.h})`;

  let active = $derived(same($colorPalette.one, palette.one) && same($colorPalette.two, palette.two));
</script>

<button
  type="button"
  class="palette-scope flex items-center justify-between gap-2 px-3 py-2 rounded-2 text-one-front hover:bg-one-back focus-visible:(outline-1.5 outline-solid outline-one outline-offset-2) cursor-pointer text-left transition-lively"
  class:bg-one-back={active}
  style="--color-original-one:{css(palette.one)};--color-original-two:{css(palette.two)}"
  onclick={() => colorPalette.set({ one: palette.one, two: palette.two })}
  aria-pressed={active}
>
  <span class="text-[0.9375rem] leading-[1.35rem] pb-px border-b {active ? 'border-current' : 'border-transparent'}">
    {palette.name}
  </span>
  <span class="inline-flex items-center gap-1 shrink-0" aria-hidden="true">
    <span class="w-3 h-3 rounded-full bg-one"></span>
    <span class="w-2 h-2 rounded-full bg-two"></span>
  </span>
</button>
