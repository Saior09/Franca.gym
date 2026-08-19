"use client";

import { useMemo, useRef, useState } from "react";
import {
  WIDTH,
  PAD_LEFT,
  PAD_RIGHT,
  PAD_TOP,
  PAD_BOTTOM,
  GRID_COLOR,
  AXIS_COLOR,
  MUTED_COLOR,
  SURFACE_COLOR,
  niceStep,
  formatVolume,
  formatShortDate,
} from "./chart-utils";

const HEIGHT = 240;

type SeriesInput = {
  id: string;
  name: string;
  color: string;
  points: { date: string; volume: number }[];
};

export function MultiVolumeChart({ dates, series, title }: { dates: string[]; series: SeriesInput[]; title: string }) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const plot = useMemo(() => {
    if (dates.length === 0) return null;

    const maxVolume = Math.max(0, ...series.flatMap((s) => s.points.map((p) => p.volume)));
    const step = niceStep(maxVolume);
    const yMax = Math.max(step, Math.ceil(maxVolume / step) * step);
    const ticks: number[] = [];
    for (let v = 0; v <= yMax; v += step) ticks.push(v);

    const innerW = WIDTH - PAD_LEFT - PAD_RIGHT;
    const innerH = HEIGHT - PAD_TOP - PAD_BOTTOM;

    const xFor = (i: number) => (dates.length === 1 ? PAD_LEFT + innerW / 2 : PAD_LEFT + (innerW * i) / (dates.length - 1));
    const yFor = (v: number) => PAD_TOP + innerH - (innerH * v) / yMax;

    const dateIndex = new Map(dates.map((d, i) => [d, i]));

    const lines = series.map((s) => {
      const coordByIdx = new Map<number, { x: number; y: number; volume: number }>();
      const segments: string[] = [];
      let current = "";
      let lastIdx: number | null = null;

      for (const p of s.points) {
        const idx = dateIndex.get(p.date);
        if (idx === undefined) continue;
        const x = xFor(idx);
        const y = yFor(p.volume);
        coordByIdx.set(idx, { x, y, volume: p.volume });

        if (lastIdx === null || idx !== lastIdx + 1) {
          if (current) segments.push(current);
          current = `M${x},${y}`;
        } else {
          current += ` L${x},${y}`;
        }
        lastIdx = idx;
      }
      if (current) segments.push(current);

      return { ...s, path: segments.join(" "), coordByIdx };
    });

    return { ticks, yMax, innerH, xFor, lines };
  }, [dates, series]);

  const hasData = series.some((s) => s.points.length > 0);
  if (!plot || !hasData) {
    return <p className="text-sm text-neutral-500">Sem registros suficientes ainda.</p>;
  }

  function handlePointer(e: React.PointerEvent<SVGSVGElement>) {
    const svg = svgRef.current;
    if (!svg || !plot) return;
    const rect = svg.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * WIDTH;
    let nearest = 0;
    let nearestDist = Infinity;
    dates.forEach((_, i) => {
      const x = plot.xFor(i);
      const d = Math.abs(x - px);
      if (d < nearestDist) {
        nearestDist = d;
        nearest = i;
      }
    });
    setHoverIdx(nearest);
  }

  const activeX = hoverIdx !== null ? plot.xFor(hoverIdx) : null;
  const activeRows =
    hoverIdx !== null
      ? plot.lines
          .map((l) => ({ name: l.name, color: l.color, point: l.coordByIdx.get(hoverIdx) }))
          .filter((r) => r.point)
      : [];

  return (
    <div>
      <div className="relative">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="w-full touch-none select-none"
          role="img"
          aria-label={title}
          onPointerMove={handlePointer}
          onPointerDown={handlePointer}
          onPointerLeave={() => setHoverIdx(null)}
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

          {activeX !== null && (
            <line x1={activeX} x2={activeX} y1={PAD_TOP} y2={PAD_TOP + plot.innerH} stroke={AXIS_COLOR} strokeWidth={1} />
          )}

          {plot.lines.map((l) => (
            <g key={l.id}>
              <path d={l.path} fill="none" stroke={l.color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
              {[...l.coordByIdx.entries()].map(([idx, c]) => (
                <circle
                  key={idx}
                  cx={c.x}
                  cy={c.y}
                  r={idx === hoverIdx ? 6 : 4}
                  fill={l.color}
                  stroke={SURFACE_COLOR}
                  strokeWidth={2}
                />
              ))}
            </g>
          ))}

          <text x={plot.xFor(0)} y={HEIGHT - 6} textAnchor="start" fontSize={11} fill={MUTED_COLOR}>
            {formatShortDate(dates[0])}
          </text>
          {dates.length > 1 && (
            <text x={plot.xFor(dates.length - 1)} y={HEIGHT - 6} textAnchor="end" fontSize={11} fill={MUTED_COLOR}>
              {formatShortDate(dates[dates.length - 1])}
            </text>
          )}
        </svg>

        {activeX !== null && activeRows.length > 0 && (
          <div
            className="pointer-events-none absolute z-10 flex flex-col gap-1 rounded-md border border-neutral-700 bg-neutral-900 px-2 py-1.5 text-xs shadow-lg"
            style={{
              left: `${(activeX / WIDTH) * 100}%`,
              top: 4,
              transform: activeX > WIDTH * 0.6 ? "translateX(-100%)" : "translateX(0)",
            }}
          >
            <p className="text-neutral-400">{formatShortDate(dates[hoverIdx!])}</p>
            {activeRows.map((r) => (
              <p key={r.name} className="flex items-center gap-1.5 whitespace-nowrap">
                <span className="inline-block h-0.5 w-3 shrink-0" style={{ background: r.color }} />
                <span className="font-semibold text-neutral-50">{formatVolume(r.point!.volume)} kg</span>
                <span className="text-neutral-400">{r.name}</span>
              </p>
            ))}
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
        {series.map((s) => (
          <span key={s.id} className="flex items-center gap-1.5 text-neutral-300">
            <span className="inline-block h-0.5 w-3 shrink-0" style={{ background: s.color }} />
            {s.name}
          </span>
        ))}
      </div>
    </div>
  );
}
