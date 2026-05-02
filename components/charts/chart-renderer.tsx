"use client";

import * as React from "react";
import {
  Bar,
  BarChart,
  Line,
  LineChart,
  Area,
  AreaChart,
  Pie,
  PieChart,
  Cell,
  Scatter,
  ScatterChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import type { ChartConfig } from "@/lib/ai/schema";
import { transformData } from "@/lib/charts/transform";
import { CHART_PALETTE, colorFor } from "@/lib/charts/palette";
import type { Row } from "@/lib/csv/types";

type Props = {
  config: ChartConfig;
  rows: Row[];
  /** Fixed height in px, or "100%" to fill the parent (parent must have a height). */
  height?: number | "100%";
  palette?: readonly string[];
};

export function ChartRenderer({ config, rows, height = 260, palette = CHART_PALETTE }: Props) {
  const containerHeight: number | `${number}%` = height;
  const data = React.useMemo(() => transformData(rows, config), [rows, config]);

  if (data.points.length === 0) {
    return (
      <div
        style={{ height }}
        className="border-border/60 text-muted-foreground flex items-center justify-center rounded-lg border border-dashed text-xs"
      >
        No data to plot. Try a different question.
      </div>
    );
  }

  const axisProps = {
    stroke: "var(--muted-foreground)",
    tick: { fontSize: 11, fill: "var(--muted-foreground)" } as const,
    tickLine: false,
    axisLine: { stroke: "var(--border)" } as const,
  };
  const gridProps = { strokeDasharray: "3 3", stroke: "var(--border)" } as const;
  const tooltipProps = {
    contentStyle: {
      background: "var(--popover)",
      border: "1px solid var(--border)",
      borderRadius: 8,
      color: "var(--popover-foreground)",
      fontSize: 12,
    },
    cursor: { fill: "var(--muted)", opacity: 0.4 },
  };

  switch (config.type) {
    case "bar":
    case "stacked-bar": {
      const isStacked = config.type === "stacked-bar";
      return (
        <ResponsiveContainer width="100%" height={containerHeight}>
          <BarChart data={data.points} margin={{ top: 8, right: 12, bottom: 8, left: 0 }}>
            <CartesianGrid {...gridProps} vertical={false} />
            <XAxis dataKey={data.xKey} {...axisProps} />
            <YAxis {...axisProps} />
            <Tooltip {...tooltipProps} />
            {data.series.length > 1 && <Legend wrapperStyle={{ fontSize: 11 }} />}
            {data.series.map((s, i) => (
              <Bar
                key={s.key}
                dataKey={s.key}
                fill={colorFor(i, palette)}
                stackId={isStacked ? "stack" : undefined}
                radius={isStacked ? 0 : [4, 4, 0, 0]}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      );
    }

    case "horizontal-bar": {
      return (
        <ResponsiveContainer width="100%" height={containerHeight}>
          <BarChart
            data={data.points}
            layout="vertical"
            margin={{ top: 8, right: 12, bottom: 8, left: 0 }}
          >
            <CartesianGrid {...gridProps} horizontal={false} />
            <XAxis type="number" {...axisProps} />
            <YAxis type="category" dataKey={data.xKey} {...axisProps} width={96} />
            <Tooltip {...tooltipProps} />
            {data.series.length > 1 && <Legend wrapperStyle={{ fontSize: 11 }} />}
            {data.series.map((s, i) => (
              <Bar key={s.key} dataKey={s.key} fill={colorFor(i, palette)} radius={[0, 4, 4, 0]} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      );
    }

    case "line": {
      return (
        <ResponsiveContainer width="100%" height={containerHeight}>
          <LineChart data={data.points} margin={{ top: 8, right: 12, bottom: 8, left: 0 }}>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey={data.xKey} {...axisProps} />
            <YAxis {...axisProps} />
            <Tooltip {...tooltipProps} />
            {data.series.length > 1 && <Legend wrapperStyle={{ fontSize: 11 }} />}
            {data.series.map((s, i) => (
              <Line
                key={s.key}
                dataKey={s.key}
                stroke={colorFor(i, palette)}
                strokeWidth={2}
                dot={{ r: 2, fill: colorFor(i, palette) }}
                activeDot={{ r: 4 }}
                type="monotone"
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      );
    }

    case "area": {
      return (
        <ResponsiveContainer width="100%" height={containerHeight}>
          <AreaChart data={data.points} margin={{ top: 8, right: 12, bottom: 8, left: 0 }}>
            <defs>
              {data.series.map((s, i) => (
                <linearGradient key={s.key} id={`g-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={colorFor(i, palette)} stopOpacity={0.4} />
                  <stop offset="100%" stopColor={colorFor(i, palette)} stopOpacity={0.04} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey={data.xKey} {...axisProps} />
            <YAxis {...axisProps} />
            <Tooltip {...tooltipProps} />
            {data.series.length > 1 && <Legend wrapperStyle={{ fontSize: 11 }} />}
            {data.series.map((s, i) => (
              <Area
                key={s.key}
                dataKey={s.key}
                stroke={colorFor(i, palette)}
                fill={`url(#g-${s.key})`}
                strokeWidth={2}
                type="monotone"
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      );
    }

    case "pie":
    case "donut": {
      const innerRadius = config.type === "donut" ? 60 : 0;
      const dataKey = data.series[0]?.key ?? config.y[0];
      return (
        <ResponsiveContainer width="100%" height={containerHeight}>
          <PieChart>
            <Pie
              data={data.points}
              dataKey={dataKey}
              nameKey={data.xKey}
              innerRadius={innerRadius}
              outerRadius="80%"
              paddingAngle={2}
              stroke="var(--surface)"
              strokeWidth={2}
            >
              {data.points.map((_, i) => (
                <Cell key={i} fill={colorFor(i, palette)} />
              ))}
            </Pie>
            <Tooltip {...tooltipProps} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
          </PieChart>
        </ResponsiveContainer>
      );
    }

    case "scatter": {
      const xNumKey = data.xKey;
      const yKey = data.series[0]?.key ?? config.y[0];
      return (
        <ResponsiveContainer width="100%" height={containerHeight}>
          <ScatterChart margin={{ top: 8, right: 12, bottom: 8, left: 0 }}>
            <CartesianGrid {...gridProps} />
            <XAxis type="number" dataKey={xNumKey} name={xNumKey} {...axisProps} />
            <YAxis type="number" dataKey={yKey} name={yKey} {...axisProps} />
            <Tooltip {...tooltipProps} cursor={{ strokeDasharray: "3 3" }} />
            <Scatter data={data.points} fill={colorFor(0, palette)} />
          </ScatterChart>
        </ResponsiveContainer>
      );
    }

    default:
      return null;
  }
}
