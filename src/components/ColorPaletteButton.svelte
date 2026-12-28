<script lang="ts">
  import { colorPalette, type ColorPaletteSetting } from "src/stores/color-palette";

  let { palette, title = "Color Palette", children }: {
    palette: ColorPaletteSetting;
    title?: string;
    children?: any;
  } = $props();

  const swatchL = (l: number) => Math.max(0.45, Math.min(0.82, 0.65 + (l - 0.6) * 0.45));

  let background = $derived(
    `linear-gradient(to right, oklch(${swatchL(palette.one.l)} ${palette.one.c} ${palette.one.h}) 50%, oklch(${swatchL(palette.two.l)} ${palette.two.c} ${palette.two.h}) 0)`,
  );
</script>

<button class="flex gap-1" {title} onclick={() => colorPalette.set(palette)} aria-label={title}>
  {#if children}
    {@render children()}
  {:else}
    <div class="w-4.5 h-4.5 rounded-full" style="background: {background}"></div>
  {/if}
</button>
