<script lang="ts">
  import ColorPlayer from "./ColorPlayer.svelte";
  import { colorPalette } from "../stores/color-palette";
</script>

<div id="palette-player" class="grid grid-cols-1 sm:grid-cols-2 gap-5 w-full items-stretch">
  {#each (["one", "two"] as const) as slot}
    <ColorPlayer
      label={slot === "one" ? "One" : "Two"}
      swatchVar={`var(--color-${slot})`}
      color={$colorPalette[slot]}
      onChange={c => colorPalette.set({ ...$colorPalette, [slot]: { ...c, mode: "oklch" } })}
    />
  {/each}
</div>
