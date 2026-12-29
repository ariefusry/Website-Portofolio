"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

const CHARS = " .:-=+*#";
const CELL = 13;

/** Hiasan: medan karakter ASCII yang bergelombang pelan dan memudar ke tepi. */
export function AsciiField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion() ?? false;

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let w = 0;
    let h = 0;
    let frame = 0;
    let visible = false;

    const draw = (ms: number) => {
      const t = reduced ? 0 : ms / 1000;
      ctx.clearRect(0, 0, w, h);
      ctx.font = "12px ui-monospace, Consolas, monospace";
      // Warna dari CSS `color`, jadi ikut tema tanpa daftar warna sendiri.
      ctx.fillStyle = getComputedStyle(canvas).color;
      for (let j = 0; j * CELL < h; j++) {
        for (let i = 0; i * CELL < w; i++) {
          const px = i * CELL;
          const py = j * CELL;
          const fade =
            1 - Math.hypot((px - w / 2) / (w / 2), (py - h * 0.62) / (h * 0.62));
          if (fade <= 0) continue;
          const v =
            (Math.sin(i * 0.22 + t * 0.9) +
              Math.sin(j * 0.3 - t * 0.7) +
              Math.sin((i + j) * 0.14 + t * 0.5) +
              3) /
            6;
          ctx.globalAlpha = Math.min(1, fade * 1.6) * 0.5;
          ctx.fillText(
            CHARS[Math.min(CHARS.length - 1, Math.floor(v * CHARS.length))],
            px,
            py,
          );
        }
      }
    };

    const loop = (ms: number) => {
      draw(ms);
      frame = requestAnimationFrame(loop);
    };

    const redraw = () => draw(performance.now());

    // Mengubah ukuran buffer mengosongkan canvas, jadi langsung digambar ulang.
    const resize = new ResizeObserver(() => {
      const dpr = window.devicePixelRatio || 1;
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      redraw();
    });
    resize.observe(canvas);

    const view = new IntersectionObserver(([entry]) => {
      if (reduced || entry.isIntersecting === visible) return;
      visible = entry.isIntersecting;
      if (visible) frame = requestAnimationFrame(loop);
      else cancelAnimationFrame(frame);
    });
    view.observe(canvas);

    // Bingkai diam harus digambar ulang sendiri saat tema berganti.
    const theme = new MutationObserver(redraw);
    theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    scheme.addEventListener("change", redraw);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      view.disconnect();
      theme.disconnect();
      scheme.removeEventListener("change", redraw);
    };
  }, [reduced]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={cn("pointer-events-none text-ink", className)}
    />
  );
}
