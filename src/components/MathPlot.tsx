import React, { useMemo } from 'react';
import { Plot } from '../data/lessonData';
import { evalExpr } from '../utils/mathEval';
import { Lang } from '../types';
import { RichText } from './RichText';

const CURVE_COLORS = ['#1D4ED8', '#059669', '#DC2626', '#D97706'];

interface MathPlotProps {
  plot: Plot;
  lang: Lang;
  caption?: string;
}

export const MathPlot: React.FC<MathPlotProps> = ({ plot, lang, caption }) => {
  const width = 420;
  const height = 340;
  const pad = { top: 20, right: 20, bottom: 32, left: 36 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const [xMin, xMax] = plot.xRange;
  const [yMin, yMax] = plot.yRange;

  const toX = (x: number) => pad.left + ((x - xMin) / (xMax - xMin)) * plotW;
  const toY = (y: number) => pad.top + ((yMax - y) / (yMax - yMin)) * plotH;

  const paths = useMemo(() => {
    const samples = 400;
    return plot.curves.map((curve) => {
      const start = curve.openFrom ? curve.from + 1e-4 : curve.from;
      const end = curve.openTo ? curve.to - 1e-4 : curve.to;
      const dParts: string[] = [];
      let penDown = false;

      for (let i = 0; i <= samples; i += 1) {
        const x = start + ((end - start) * i) / samples;
        const y = evalExpr(curve.expr, { x });
        if (!Number.isFinite(y) || y < yMin - 0.15 || y > yMax + 0.15) {
          penDown = false;
          continue;
        }
        const px = toX(x);
        const py = toY(Math.max(yMin, Math.min(yMax, y)));
        if (!penDown) {
          dParts.push(`M ${px.toFixed(2)} ${py.toFixed(2)}`);
          penDown = true;
        } else {
          dParts.push(`L ${px.toFixed(2)} ${py.toFixed(2)}`);
        }
      }
      return dParts.join(' ');
    });
  }, [plot, xMin, xMax, yMin, yMax]);

  const xTicks = useMemo(() => {
    const arr: number[] = [];
    for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x += 1) {
      if (x !== 0) arr.push(x);
    }
    return arr;
  }, [xMin, xMax]);

  const yTicks = useMemo(() => {
    const arr: number[] = [];
    for (let y = Math.ceil(yMin); y <= Math.floor(yMax); y += 1) {
      if (y !== 0) arr.push(y);
    }
    return arr;
  }, [yMin, yMax]);

  const originX = toX(0);
  const originY = toY(0);
  const hasYAxis = xMin <= 0 && xMax >= 0;
  const hasXAxis = yMin <= 0 && yMax >= 0;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 sm:p-4">
      <div className="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
        <RichText text={plot.title[lang]} inline />
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto block select-none"
        role="img"
        aria-label={plot.title[lang]}
      >
        {/* Grid lines */}
        <g className="stroke-slate-200/80 dark:stroke-slate-800" strokeWidth="1">
          {xTicks.map((x) => (
            <line key={`gx-${x}`} x1={toX(x)} y1={pad.top} x2={toX(x)} y2={pad.top + plotH} />
          ))}
          {yTicks.map((y) => (
            <line key={`gy-${y}`} x1={pad.left} y1={toY(y)} x2={pad.left + plotW} y2={toY(y)} />
          ))}
        </g>

        {/* Axes */}
        {hasXAxis && (
          <g className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.5">
            <line x1={pad.left} y1={originY} x2={pad.left + plotW + 6} y2={originY} />
            <polygon
              points={`${pad.left + plotW + 8},${originY} ${pad.left + plotW + 1},${originY - 4} ${pad.left + plotW + 1},${originY + 4}`}
              className="fill-slate-600 dark:fill-slate-400 stroke-none"
            />
          </g>
        )}
        {hasYAxis && (
          <g className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.5">
            <line x1={originX} y1={pad.top + plotH} x2={originX} y2={pad.top - 6} />
            <polygon
              points={`${originX},${pad.top - 8} ${originX - 4},${pad.top - 1} ${originX + 4},${pad.top - 1}`}
              className="fill-slate-600 dark:fill-slate-400 stroke-none"
            />
          </g>
        )}

        {/* Axis labels */}
        <text
          x={pad.left + plotW + 8}
          y={originY + 15}
          className="fill-slate-600 dark:fill-slate-300 text-[11px] font-medium"
          textAnchor="end"
        >
          x
        </text>
        <text
          x={originX + 8}
          y={pad.top + 4}
          className="fill-slate-600 dark:fill-slate-300 text-[11px] font-medium"
        >
          y
        </text>

        {/* Integer ticks */}
        {xTicks.map((x) => (
          <text
            key={`tx-${x}`}
            x={toX(x)}
            y={hasXAxis ? originY + 14 : pad.top + plotH + 14}
            textAnchor="middle"
            className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono-num"
          >
            {x}
          </text>
        ))}
        {yTicks.map((y) => (
          <text
            key={`ty-${y}`}
            x={hasYAxis ? originX - 8 : pad.left - 8}
            y={toY(y) + 3.5}
            textAnchor="end"
            className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono-num"
          >
            {y}
          </text>
        ))}
        {hasXAxis && hasYAxis && (
          <text
            x={originX - 7}
            y={originY + 14}
            textAnchor="end"
            className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono-num"
          >
            O
          </text>
        )}

        {/* Clipped curves */}
        <defs>
          <clipPath id={`clip-${xMin}-${xMax}-${yMin}-${yMax}-${plot.curves.length}`}>
            <rect x={pad.left} y={pad.top} width={plotW} height={plotH} />
          </clipPath>
        </defs>
        <g clipPath={`url(#clip-${xMin}-${xMax}-${yMin}-${yMax}-${plot.curves.length})`}>
          {paths.map((d, idx) => (
            <path
              key={`c-${idx}`}
              d={d}
              fill="none"
              stroke={CURVE_COLORS[idx % CURVE_COLORS.length]}
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </g>

        {/* Marked points */}
        {plot.points?.map((pt, idx) => (
          <g key={`pt-${idx}`}>
            <circle
              cx={toX(pt.x)}
              cy={toY(pt.y)}
              r="4.5"
              className="fill-slate-900 dark:fill-white stroke-white dark:stroke-slate-900"
              strokeWidth="1.5"
            />
            <text
              x={toX(pt.x) + 7}
              y={toY(pt.y) - 6}
              className="fill-slate-800 dark:fill-slate-100 text-[11px] font-mono-num font-medium"
            >
              {pt.label ?? `(${pt.x}; ${pt.y})`}
            </text>
          </g>
        ))}
      </svg>

      {/* Legend */}
      <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-700 dark:text-slate-300">
        {plot.curves.map((curve, idx) => (
          <div key={`leg-${idx}`} className="flex items-center gap-1.5">
            <span
              className="inline-block h-0.5 w-5 rounded-full"
              style={{ backgroundColor: CURVE_COLORS[idx % CURVE_COLORS.length] }}
              aria-hidden="true"
            />
            <span className="font-mono-num">{curve.label ?? curve.expr}</span>
          </div>
        ))}
      </div>

      {caption && (
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          {caption}
        </p>
      )}
    </div>
  );
};
