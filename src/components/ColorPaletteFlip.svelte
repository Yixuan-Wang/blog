<script lang="ts">
  import { colorPalette } from "src/stores/color-palette";
</script>

<button
  type="button"
  class="inline-flex items-center gap-1 text-sm text-muted hover:text-front transition-lively cursor-pointer"
  onclick={() => colorPalette.set({ one: $colorPalette.two, two: $colorPalette.one })}
  title="Flip primary and secondary colors"
>
  <span class="i-mdi-swap-horizontal text-base" aria-hidden="true"></span>
  <span>Flip</span>
</button>
