"use client";

import { useMemo, useRef, useState } from "react";

type Point = { date: string; volume: number };

const WIDTH = 600;
const HEIGHT = 220;
const PAD_LEFT = 48;
const PAD_RIGHT = 12;
const PAD_TOP = 16;
const PAD_BOTTOM = 28;
const LINE_COLOR = "#3987e5";
const GRID_COLOR = "#2c2c2a";
const AXIS_COLOR = "#383835";
const MUTED_COLOR = "#898781";
const SURFACE_COLOR = "#0a0a0a";

export function VolumeChart({ points, title }: { points: Point[]; title: string }) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const plot = useMemo(() => {
    if (points.length === 0) return null;

    const maxVolume = Math.max(...points.map((p) => p.volume), 0);
    const step = niceStep(maxVolume);
    const yMax = Math.max(step, Math.ceil(maxVolume / step) * step);
    const ticks: number[] = [];
    for (let v = 0; v <= yMax; v += step) ticks.push(v);

    const innerW = WIDTH - PAD_LEFT - PAD_RIGHT;
    const innerH = HEIGHT - PAD_TOP - PAD_BOTTOM;

    const xFor = (i: number) =>
      points.length === 1 ? PAD_LEFT + innerW / 2 : PAD_LEFT + (innerW * i) / (points.length - 1);
    const yFor = (v: number) => PAD_TOP + innerH - (innerH * v) / yMax;

    const coords = points.map((p, i) => ({ x: xFor(i), y: yFor(p.volume), ...p }));
    const linePath = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x},${c.y}`).join(" ");

    return { ticks, yMax, coords, linePath, innerH };
  }, [points]);

  if (!plot) {
    return <p className="text-sm text-neutral-500">Sem registros suficientes ainda.</p>;
  }

  function handlePointer(e: React.PointerEvent<SVGSVGElement>) {
    const svg = svgRef.current;
    if (!svg || !plot) return;
    const rect = svg.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * WIDTH;
    let nearest = 0;
    let nearestDist = Infinity;
    plot.coords.forEach((c, i) => {
      const d = Math.abs(c.x - px);
      if (d < nearestDist) {
        nearestDist = d;
        nearest = i;
      }
    });
    setHoverIndex(nearest);
  }

  const last = plot.coords[plot.coords.length - 1];
  const active = hoverIndex !== null ? plot.coords[hoverIndex] : null;

  return (
    <div className="relative">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="w-full touch-none select-none"
        role="img"
        aria-label={title}
        onPointerMove={handlePointer}
        onPointerDown={handlePointer}
        onPointerLeave={() => setHoverIndex(null)}
      >
        {plot.ticks.map((t) => {
          const y = PAD_TOP + plot.innerH - (plot.innerH * t) / plot.yMax;
          return (
            <g key={t}>
              <line x1={PAD_LEFT} x2={WIDTH - PAD_RIGHT} y1={y} y2={y} stroke={GRID_COLOR} strokeWidth={1} />
              <text x={PAD_LEFT - 8} y={y + 4} textAnchor="end" fontSize={11} fill={MUTED_COLOR}>
                {formatVolume(t)}
              </text>
            </g>
          );
        })}

        <line
          x1={PAD_LEFT}
          x2={WIDTH - PAD_RIGHT}
          y1={PAD_TOP + plot.innerH}
          y2={PAD_TOP + plot.innerH}
          stroke={AXIS_COLOR}
          strokeWidth={1}
        />

        <path d={plot.linePath} fill="none" stroke={LINE_COLOR} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />

        {active && (
          <line x1={active.x} x2={active.x} y1={PAD_TOP} y2={PAD_TOP + plot.innerH} stroke={AXIS_COLOR} strokeWidth={1} />
        )}

        {plot.coords.map((c, i) => (
          <circle
            key={i}
            cx={c.x}
            cy={c.y}
            r={i === hoverIndex || (hoverIndex === null && i === plot.coords.length - 1) ? 6 : 4}
            fill={LINE_COLOR}
            stroke={SURFACE_COLOR}
            strokeWidth={2}
          />
        ))}

        <text x={last.x} y={last.y - 12} textAnchor="end" fontSize={12} fill="#ffffff" fontWeight={600}>
          {formatVolume(last.volume)}
        </text>

        <text x={plot.coords[0].x} y={HEIGHT - 6} textAnchor="start" fontSize={11} fill={MUTED_COLOR}>
          {formatDate(points[0].date)}
        </text>
        {points.length > 1 && (
          <text x={last.x} y={HEIGHT - 6} textAnchor="end" fontSize={11} fill={MUTED_COLOR}>
            {formatDate(points[points.length - 1].date)}
          </text>
        )}
      </svg>

      {active && (
        <div
          className="pointer-events-none absolute z-10 rounded-md border border-neutral-700 bg-neutral-900 px-2 py-1 text-xs whitespace-nowrap shadow-lg"
          style={{
            left: `${(active.x / WIDTH) * 100}%`,
            top: `${(active.y / HEIGHT) * 100}%`,
            transform: "translate(-50%, -130%)",
          }}
        >
          <p className="font-semibold text-neutral-50">{formatVolume(active.volume)} kg</p>
          <p className="text-neutral-400">{formatDate(active.date)}</p>
        </div>
      )}
    </div>
  );
}

function niceStep(max: number, targetTicks = 4) {
  const rough = max / targetTicks;
  if (rough <= 0) return 1;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rough)));
  const residual = rough / magnitude;
  let step: number;
  if (residual > 5) step = 10 * magnitude;
  else if (residual > 2) step = 5 * magnitude;
  else if (residual > 1) step = 2 * magnitude;
  else step = magnitude;
  return step || 1;
}

function formatVolume(v: number) {
  return v.toLocaleString("pt-BR");
}

function formatDate(iso: string) {
  if (!iso) return "";
  const [, m, d] = iso.split("-");
  return `${d}/${m}`;
}
