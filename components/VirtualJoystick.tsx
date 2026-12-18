"use client";

import { useRef, useState } from "react";

interface Props {
  label: string;
  size?: number;
  accentColor?: string;
  autoCenter?: boolean;
  onMove: (x: number, y: number) => void; // x: -1..1 (right+), y: -1..1 (up/forward+)
  onRelease?: () => void;
}

export default function VirtualJoystick({
  label,
  size = 150,
  accentColor = "#ff6b6b",
  autoCenter = true,
  onMove,
  onRelease,
}: Props) {
  const baseRef = useRef<HTMLDivElement>(null);
  const lastSentRef = useRef<number>(0);
  const [knob, setKnob] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  const maxRadius = size * 0.34;

  const updateFromPointer = (clientX: number, clientY: number, force = false) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }
    setKnob({ x: dx, y: dy });

    const now = Date.now();
    if (force || now - lastSentRef.current >= 80) {
      lastSentRef.current = now;
      const nx = Number((dx / maxRadius).toFixed(2));
      const ny = Number((-dy / maxRadius).toFixed(2)); // up = +1
      onMove(nx, ny);
    }
  };

  const handleRelease = () => {
    if (!dragging) return;
    setDragging(false);
    if (autoCenter) {
      setKnob({ x: 0, y: 0 });
    }
    onRelease?.();
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, userSelect: "none" }}>
      <div
        ref={baseRef}
        onPointerDown={(e) => {
          (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
          setDragging(true);
          updateFromPointer(e.clientX, e.clientY, true);
        }}
        onPointerMove={(e) => {
          if (dragging) updateFromPointer(e.clientX, e.clientY);
        }}
        onPointerUp={handleRelease}
        onPointerCancel={handleRelease}
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          background: "radial-gradient(circle at center, #ffffff 0%, #f3ede7 100%)",
          border: "2px solid #e6ddd4",
          boxShadow: "inset 0 2px 8px rgba(0,0,0,0.06)",
          position: "relative",
          touchAction: "none",
          cursor: "grab",
        }}
      >
        <div
          style={{
            width: size * 0.36,
            height: size * 0.36,
            borderRadius: "50%",
            background: accentColor,
            boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))`,
            transition: dragging ? "none" : "transform 120ms ease-out",
          }}
        />
      </div>
      <span style={{ fontSize: 11, fontWeight: 700, color: "#69625d" }}>{label}</span>
    </div>
  );
}
