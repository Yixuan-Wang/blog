<script lang="ts">
  type Lch = { l: number; c: number; h: number };

  let {
    label,
    swatchVar,
    color,
    onChange,
  }: { label: string; swatchVar: string; color: Lch; onChange: (c: Lch) => void } = $props();

  const MIN_L = 0.3, MAX_L = 0.9, MAX_C = 0.22, GAMMA = 0.65, COLS = 15, ROWS = 9, L_DOTS = 15;
  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
  const round = (v: number, d: number) => Math.round(v * 10 ** d) / 10 ** d;
  const chromaAt = (ny: number) => MAX_C * clamp(1 - ny, 0, 1) ** GAMMA;
  const dotSize = (d2: number, spread: number) => 8 + Math.exp(-d2 / spread) * 4;

  let padInner: HTMLElement;
  let lTrackInner: HTMLElement;
  let draggingPad = $state(false);
  let draggingL = $state(false);

  let normH = $derived(color.h === 360 ? 1 : (((color.h % 360) + 360) % 360) / 360);
  let normC = $derived(1 - (clamp(color.c, 0, MAX_C) / MAX_C) ** (1 / GAMMA));
  let normL = $derived((clamp(color.l, MIN_L, MAX_L) - MIN_L) / (MAX_L - MIN_L));

  const padDots = Array.from({ length: ROWS * COLS }, (_, i) => {
    const nx = (i % COLS) / (COLS - 1), ny = Math.floor(i / COLS) / (ROWS - 1);
    return { nx, ny, x: nx * 100, y: ny * 100, h: nx * 360, c: chromaAt(ny) };
  });
  const lDots = Array.from({ length: L_DOTS }, (_, i) => {
    const nx = i / (L_DOTS - 1);
    return { nx, x: nx * 100, l: MIN_L + nx * (MAX_L - MIN_L) };
  });
  const fields = [
    { key: "l", label: "L", min: MIN_L, max: MAX_L, step: 0.01 },
    { key: "c", label: "C", min: 0, max: MAX_C, step: 0.005 },
    { key: "h", label: "H", min: 0, max: 360, step: 1 },
  ] as const;

  const emit = (patch: Partial<Lch>) =>
    onChange({
      l: round(clamp(patch.l ?? color.l, MIN_L, MAX_L), 2),
      c: round(clamp(patch.c ?? color.c, 0, MAX_C), 3),
      h: round(clamp(patch.h ?? color.h, 0, 360), 1),
    });

  function drag(getEl: () => HTMLElement, onMove: (nx: number, ny: number) => void, set: (v: boolean) => void) {
    let on = false;
    const move = (e: PointerEvent) => {
      const r = getEl().getBoundingClientRect();
      onMove(clamp((e.clientX - r.left) / r.width, 0, 1), clamp((e.clientY - r.top) / r.height, 0, 1));
    };
    const end = () => set(on = false);
    return {
      onpointerdown: (e: PointerEvent) => { set(on = true); (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); move(e); },
      onpointermove: (e: PointerEvent) => on && move(e),
      onpointerup: end,
      onpointercancel: end,
    };
  }

  const padDrag = drag(() => padInner, (nx, ny) => emit({ h: nx * 360, c: chromaAt(ny) }), v => (draggingPad = v));
  const lDrag = drag(() => lTrackInner, nx => emit({ l: MIN_L + nx * (MAX_L - MIN_L) }), v => (draggingL = v));

  function onPadKeyDown(e: KeyboardEvent) {
    const dh = e.shiftKey ? 15 : 3, dc = e.shiftKey ? 0.02 : 0.005;
    const patch = {
      ArrowLeft: { h: (color.h - dh + 360) % 360 },
      ArrowRight: { h: (color.h + dh) % 360 },
      ArrowUp: { c: color.c + dc },
      ArrowDown: { c: color.c - dc },
    }[e.key];
    if (patch) { e.preventDefault(); emit(patch); }
  }

  function onLKeyDown(e: KeyboardEvent) {
    const dir = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
    if (dir) { e.preventDefault(); emit({ l: color.l + dir * (e.shiftKey ? 0.05 : 0.01) }); }
  }

  let surfaceStyle = $derived(`--raw-l:${color.l};--raw-c:${color.c};--raw-h:${color.h}`);
</script>

<div class="flex flex-col items-stretch gap-2">
  <div class="flex items-center gap-2 text-sm">
    <span class="inline-block w-3 h-3 rounded-full" style:background={swatchVar}></span>
    <span class="font-medium text-front">{label}</span>
  </div>

  <div
    class="dot-surface relative select-none touch-none outline-none rounded p-4 aspect-[15/9] min-h-[120px] cursor-crosshair"
    style={surfaceStyle}
    role="slider"
    tabindex="0"
    aria-label="{label} Hue and Chroma"
    aria-valuetext="Hue {Math.round(color.h)} degrees, Chroma {color.c.toFixed(3)}"
    {...padDrag}
    onkeydown={onPadKeyDown}
  >
    <div class="relative w-full h-full" bind:this={padInner}>
      {#each padDots as d}
        {@const dx = (d.nx - normH) * 1.6}
        {@const dy = d.ny - normC}
        <span
          class="dot"
          style="left:{d.x}%;top:{d.y}%;--s:{dotSize(dx * dx + dy * dy, 0.045)}px;background:oklch(var(--effective-l) {d.c} {d.h})"
          aria-hidden="true"
        ></span>
      {/each}
      <div class="thumb" class:dragging={draggingPad} style="left:{normH * 100}%;top:{normC * 100}%"></div>
    </div>
  </div>

  <div
    class="dot-surface l-track relative select-none touch-none outline-none rounded py-2 px-4 cursor-ew-resize"
    style={surfaceStyle}
    role="slider"
    tabindex="0"
    aria-label="{label} Lightness"
    aria-valuemin={MIN_L}
    aria-valuemax={MAX_L}
    aria-valuenow={color.l}
    {...lDrag}
    onkeydown={onLKeyDown}
  >
    <div class="relative w-full h-5" bind:this={lTrackInner}>
      <div class="neutral-tick absolute left-1/2 -top-0.5 -bottom-0.5 w-px -translate-x-1/2 pointer-events-none" title="Neutral lightness (0.60)"></div>
      {#each lDots as d}
        {@const dx = d.nx - normL}
        <span
          class="dot"
          style="left:{d.x}%;top:50%;--s:{dotSize(dx * dx, 0.018)}px;--dot-l:{d.l}"
          aria-hidden="true"
        ></span>
      {/each}
      <div class="thumb" class:dragging={draggingL} style="left:{normL * 100}%;top:50%"></div>
    </div>
  </div>

  <div class="grid grid-cols-3 gap-2">
    {#each fields as f}
      <label class="flex items-center gap-1 min-w-0">
        <span class="text-muted select-none">{f.label}</span>
        <input
          class="ring-none min-w-0 w-full tabular-nums"
          type="number"
          min={f.min}
          max={f.max}
          step={f.step}
          value={color[f.key]}
          oninput={e => { if (!Number.isNaN(e.currentTarget.valueAsNumber)) emit({ [f.key]: e.currentTarget.valueAsNumber }); }}
        />
      </label>
    {/each}
  </div>
</div>

<style>
  .dot-surface {
    --effective-l: clamp(var(--l-min), var(--l-base) + (var(--raw-l) - 0.6) * var(--l-scale), var(--l-max));
    border: 1px solid rgb(var(--color-front) / 0.16);
    transition: border-color 150ms ease;
  }
  .dot-surface:hover { border-color: rgb(var(--color-front) / 0.32); }
  .dot-surface:focus-visible { border-color: var(--color-one); }

  .dot, .thumb {
    position: absolute;
    border-radius: 50%;
    transform: translate(-50%, -50%);
    pointer-events: none;
  }
  .dot { width: var(--s); height: var(--s); }

  .l-track .dot {
    background: oklch(clamp(var(--l-min), var(--l-base) + (var(--dot-l) - 0.6) * var(--l-scale), var(--l-max)) var(--raw-c) var(--raw-h));
  }
  .neutral-tick { background: rgb(var(--color-front) / 0.25); }

  .thumb {
    width: 20px;
    height: 20px;
    background: oklch(var(--effective-l) var(--raw-c) var(--raw-h));
    border: 2px solid var(--color-one-canvas);
    outline: 1px solid rgb(var(--color-front) / 0.7);
    transition: transform 120ms ease;
  }
  .thumb.dragging { transform: translate(-50%, -50%) scale(1.15); }

  @media (prefers-reduced-motion: reduce) {
    .dot-surface, .thumb { transition: none; }
  }
</style>
