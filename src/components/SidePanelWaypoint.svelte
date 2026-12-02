<script lang="ts">
  import { onMount } from "svelte";
  import type { Marker } from "~/components/geo/Geo.svelte";
  import Geo from "~/components/geo/Geo.svelte";

  interface Props {
    waypoints: Marker[];
  }

  type Source = "map" | "page";

  const { waypoints }: Props = $props();

  let geo: ReturnType<typeof Geo> | undefined = $state();
  let hovered = $state<Marker | null>(null);
  let selected = $state<Marker | null>(null);
  const waypointById = $derived(new Map(waypoints.map(marker => [marker.id, marker])));

  function select(marker: Marker, source: Source) {
    const targetElement = document.getElementById(marker.id);
    if (!targetElement)
      return;

    selected = marker;
    document.querySelectorAll("#md [aria-current=\"location\"]").forEach((el) => {
      if (el !== targetElement)
        el.removeAttribute("aria-current");
    });
    targetElement.setAttribute("aria-current", "location");

    // Open the details that belong to this waypoint.
    for (let el = targetElement.nextElementSibling; el; el = el.nextElementSibling) {
      if (el instanceof HTMLDetailsElement)
        el.open = true;
    }

    if (source === "map")
      targetElement.scrollIntoView({ behavior: "smooth", block: "start" });
    else
      geo?.flyTo(marker.lng, marker.lat);

    const detail = { data: marker, targetElement, source };
    document.dispatchEvent(new CustomEvent("waypoint:select", { detail }));
  }

  function hover(marker: Marker, isEnter: boolean, source: Source) {
    if (isEnter)
      hovered = marker;
    else if (hovered?.id === marker.id)
      hovered = null;

    const targetElement = document.getElementById(marker.id);
    if (!targetElement)
      return;

    targetElement.toggleAttribute("data-hover", isEnter);

    const detail = { data: marker, targetElement, source };
    document.dispatchEvent(new CustomEvent(isEnter ? "waypoint:focus" : "waypoint:unfocus", { detail }));
  }

  // Page → map: delegate events from waypoint headings in the post body.
  onMount(() => {
    const root = document.getElementById("md");
    if (!root)
      return;

    const findWaypoint = (target: EventTarget | null) => {
      const heading = target instanceof Element
        ? target.closest("section[data-lat][data-lng] > :is(h2, h3, h4, h5, h6)")
        : null;
      return heading ? waypointById.get(heading.id) ?? null : null;
    };

    const onClick = (event: MouseEvent) => {
      const marker = findWaypoint(event.target);
      if (marker)
        select(marker, "page");
    };

    const onPointerover = (event: PointerEvent) => {
      if (event.pointerType === "touch")
        return;
      const marker = findWaypoint(event.target);
      if (marker && marker !== findWaypoint(event.relatedTarget))
        hover(marker, true, "page");
    };

    const onPointerout = (event: PointerEvent) => {
      if (event.pointerType === "touch")
        return;
      const marker = findWaypoint(event.target);
      if (marker && marker !== findWaypoint(event.relatedTarget))
        hover(marker, false, "page");
    };

    root.addEventListener("click", onClick);
    root.addEventListener("pointerover", onPointerover);
    root.addEventListener("pointerout", onPointerout);
    return () => {
      root.removeEventListener("click", onClick);
      root.removeEventListener("pointerover", onPointerover);
      root.removeEventListener("pointerout", onPointerout);
    };
  });
</script>

<Geo
  bind:this={geo}
  markers={waypoints}
  zoom={16}
  interactive={true}
  selectedId={selected?.id}
  hoveredId={hovered?.id}
  onselect={(_, marker) => select(marker, "map")}
  onhover={(_, marker, isEnter) => hover(marker, isEnter, "map")}
/>
