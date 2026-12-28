<script lang="ts">
  import { typeface } from "~/stores/typesetting";

  let open = $state(false);
  let editorial = $derived($typeface.postContent === "serif");
  let label = $derived(editorial ? "Editorial" : "Modern");

  const toggle = () =>
    typeface.set(
      editorial
        ? { postHeading: "serif", postContent: "sans" }
        : { postHeading: "sans", postContent: "serif" },
    );
</script>

<div
  class="hover-component-container"
  onmouseenter={() => { if (matchMedia("(pointer: fine)").matches) open = true; }}
  onmouseleave={() => (open = false)}
>
  <div class="hover-component-handle">
    <button
      type="button"
      onclick={toggle}
      aria-label={`Typeface: ${label}`}
      class="inline-flex items-center text-one-front @hover-text-one transition-lively cursor-pointer"
    >
      <div class={editorial ? "i-mdi-newspaper" : "i-mdi-newspaper-variant"}></div>
    </button>
  </div>
  {#if open}
    <div class="hover-component-content block!">
      <div class="tip">{label}</div>
    </div>
  {/if}
</div>
