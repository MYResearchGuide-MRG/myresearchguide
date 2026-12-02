"use client";

import { useEffect, useRef } from "react";

import styles from "./organisation.module.css";

// Department marks drawn as 9x9 pixel glyphs, matching the research network art.
const GLYPHS = {
  code: ["000000000", "000001000", "001001100", "011010110", "110010011", "011010110", "001100100", "000100000", "000000000"],
  camera: ["000000000", "000111000", "111111111", "100000001", "100111001", "100101001", "100111001", "100000001", "111111111"],
  handshake: ["000000000", "010000010", "111000111", "010000010", "000000000", "111000111", "101111101", "101000101", "000000000"],
  clipboard: ["000111000", "011101110", "010000010", "010111010", "010000010", "010111010", "010000010", "010000010", "011111110"],
  calendar: ["001000100", "111111111", "101000101", "111111111", "100000001", "101010101", "100000001", "101010001", "111111111"],
  pen: ["000000110", "000001111", "000010111", "000100010", "001000100", "010001000", "110010000", "111100000", "110000000"],
  wallet: ["000000000", "011111100", "100000010", "111111111", "100000001", "100001111", "100001011", "100001111", "111111111"],
};

const ICON_X = 42;
const RADIUS = 18;
const PITCH = 3.5;
const FRAME_MS = 1000 / 30;
const INTRO_MS = 1100;

const clamp = (value) => Math.min(1, Math.max(0, value));

export default function DepartmentHeaderGraphic({ icon, seed = 0, shown, active, reduced }) {
  const canvasRef = useRef(null);
  // Read inside the frame loop through a ref so hovering never restarts it.
  const stateRef = useRef({ shown, active });

  useEffect(() => {
    stateRef.current = { shown, active };
  }, [shown, active]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return undefined;
    const glyph = GLYPHS[icon] || GLYPHS.code;
    let width = 0;
    let height = 0;
    let spin = 0;
    // Reduced motion skips straight to the finished drawing.
    let intro = reduced ? 1 : 0;
    let hover = 0;
    let last = 0;
    let frame = 0;
    let visible = false;

    // `progress` sweeps the ring in clockwise from twelve o'clock.
    const ring = (radius, colour, rotation, progress) => {
      const count = Math.round((2 * Math.PI * radius) / PITCH);
      ctx.fillStyle = colour;
      for (let dot = 0; dot < Math.round(count * progress); dot += 1) {
        const angle = (dot / count) * Math.PI * 2 - Math.PI / 2 + rotation;
        ctx.fillRect(ICON_X + Math.cos(angle) * radius - 0.65, height / 2 + Math.sin(angle) * radius - 0.65, 1.3, 1.3);
      }
    };

    const mix = (from, to) => {
      const value = Math.round(from + (to - from) * hover);
      return `rgb(${value},${value},${value})`;
    };

    const paint = () => {
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);

      const direction = seed % 2 ? 1 : -1;
      const eased = 1 - (1 - intro) ** 3;
      ring(RADIUS, mix(198, 255), spin * direction, eased);
      ring(RADIUS + 4, mix(85, 160), -spin * direction, clamp(eased * 1.3 - 0.3));

      // Pixels switch on outward from the centre.
      glyph.forEach((row, y) => {
        [...row].forEach((pixel, x) => {
          if (pixel !== "1") return;
          const distance = Math.hypot(x - 4, y - 4) / 5.7;
          const on = clamp((intro - 0.3 - distance * 0.5) / 0.2);
          if (!on) return;
          const size = 1.6 * on;
          ctx.fillStyle = mix(232, 255);
          ctx.fillRect(ICON_X + (x - 4) * 2 - size / 2, height / 2 + (y - 4) * 2 - size / 2, size, size);
        });
      });
    };

    const tick = (now) => {
      if (now - last >= FRAME_MS) {
        const delta = Math.min(now - last, 80);
        const state = stateRef.current;
        last = now;
        if (state.shown) intro = Math.min(1, intro + delta / INTRO_MS);
        hover += ((state.active ? 1 : 0) - hover) * Math.min(1, delta / 140);
        spin += (delta / 1000) * 0.12;
        paint();
      }
      frame = requestAnimationFrame(tick);
    };

    const sync = () => {
      cancelAnimationFrame(frame);
      if (visible && !document.hidden && !reduced) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    // clientWidth/Height ignore the reveal animation's transforms.
    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      paint();
    };

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const sizing = new ResizeObserver(resize);
    visibility.observe(canvas);
    sizing.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    resize();

    return () => {
      cancelAnimationFrame(frame);
      visibility.disconnect();
      sizing.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [icon, seed, reduced]);

  return <canvas ref={canvasRef} className={styles.treeRootCanvas} aria-hidden="true" />;
}
