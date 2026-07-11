"use client";

import { useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { useTranslations } from "next-intl";
import ProductCard from "@/components/ProductCard";
import type { CatalogProduct } from "@/lib/catalog/types";

const FILTERS = ["all", "chacha", "vodka", "gin", "absinthe", "versus"] as const;
type Filter = (typeof FILTERS)[number];

type Props = {
  products: CatalogProduct[];
  locale: "ka" | "en";
  abvLabel: string;
  carouselLabel: string;
  filterLabel: string;
};

/**
 * Pill category filters + horizontally scrollable product carousel.
 * Native scroll-snap only — no carousel library. The scroll region is
 * focusable so arrow keys scroll it; cards themselves stay tabbable.
 */
export default function ProductShowcase({
  products,
  locale,
  abvLabel,
  carouselLabel,
  filterLabel,
}: Props) {
  const t = useTranslations("Products");
  const [filter, setFilter] = useState<Filter>("all");

  const filtered =
    filter === "all" ? products : products.filter((p) => p.category === filter);

  // Mouse drag-to-scroll. Touch keeps native momentum scrolling, so we only
  // hijack the mouse. Capture and snap-disable are deferred until movement
  // crosses a threshold, so a plain click still reaches the card link.
  // `dragged` then suppresses the click that ends a real drag.
  const scrollerRef = useRef<HTMLUListElement>(null);
  const drag = useRef({
    active: false,
    dragging: false,
    dragged: false,
    startX: 0,
    startLeft: 0,
  });
  const DRAG_THRESHOLD = 5;

  const onPointerDown = (e: ReactPointerEvent<HTMLUListElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = scrollerRef.current;
    if (!el) return;
    drag.current = {
      active: true,
      dragging: false,
      dragged: false,
      startX: e.clientX,
      startLeft: el.scrollLeft,
    };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLUListElement>) => {
    const el = scrollerRef.current;
    const d = drag.current;
    if (!el || !d.active) return;
    const dx = e.clientX - d.startX;
    if (!d.dragging) {
      // Wait for real movement before hijacking the pointer.
      if (Math.abs(dx) < DRAG_THRESHOLD) return;
      d.dragging = true;
      d.dragged = true;
      el.style.scrollSnapType = "none";
      el.setPointerCapture(e.pointerId);
    }
    el.scrollLeft = d.startLeft - dx;
  };

  const endDrag = (e: ReactPointerEvent<HTMLUListElement>) => {
    const el = scrollerRef.current;
    const d = drag.current;
    if (!el || !d.active) return;
    d.active = false;
    d.dragging = false;
    el.style.scrollSnapType = "";
    if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
  };

  const onClickCapture = (e: React.MouseEvent) => {
    // Swallow the click that ends a real drag so cards don't navigate.
    if (drag.current.dragged) {
      e.preventDefault();
      e.stopPropagation();
      drag.current.dragged = false;
    }
  };

  return (
    <div>
      {/* Category filter pills */}
      <div
        role="group"
        aria-label={filterLabel}
        className="flex flex-wrap justify-center gap-2.5 mt-8"
      >
        {FILTERS.map((f) => {
          const active = f === filter;
          const isVersus = f === "versus";
          return (
            <button
              key={f}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(f)}
              className={`rounded-full px-5 py-2.5 text-xs tracking-widest uppercase font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                active
                  ? isVersus
                    ? "bg-gold text-charcoal"
                    : "bg-charcoal text-cream"
                  : isVersus
                    ? "border border-gold/60 text-charcoal/70 hover:bg-gold/15"
                    : "border border-charcoal/20 text-charcoal/70 hover:border-gold"
              }`}
            >
              {t(`categories.${f}`)}
            </button>
          );
        })}
      </div>

      {/* Scroll-snap carousel — native touch scroll + mouse drag-to-scroll */}
      <ul
        ref={scrollerRef}
        role="list"
        tabIndex={0}
        aria-label={carouselLabel}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={onClickCapture}
        onDragStart={(e) => e.preventDefault()}
        className="mt-10 flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-6 px-6 scroll-px-6 pb-2 select-none cursor-grab active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-gold"
      >
        {filtered.map((p) => (
          <li key={p.slug} className="snap-start shrink-0 w-60 sm:w-64">
            <ProductCard
              product={p}
              locale={locale}
              abvLabel={abvLabel}
              featured={p.category === "versus"}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
