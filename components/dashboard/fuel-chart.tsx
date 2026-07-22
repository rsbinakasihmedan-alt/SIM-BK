"use client";

import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, BarChart, Bar, Cell,
} from "recharts";

// ── Types ──
export type FuelDay  = { day: string; konsumsi: number };
export type EffCat   = { name: string; value: number; fill: string };

// ── Fallback data ──
const DUMMY_FUEL: FuelDay[] = [
  { day: "Sen", konsumsi: 165 },
  { day: "Sel", konsumsi: 142 },
  { day: "Rab", konsumsi: 188 },
  { day: "Kam", konsumsi: 154 },
  { day: "Jum", konsumsi: 200 },
  { day: "Sab", konsumsi: 178 },
  { day: "Min", konsumsi: 218 },
];

const DUMMY_EFF: EffCat[] = [
  { name: "Ambulans",  value: 7.8,  fill: "#ef4444" },
  { name: "Bus",       value: 6.5,  fill: "#3b82f6" },
  { name: "Mobil Ops", value: 11.2, fill: "#10b981" },
  { name: "Direksi",   value: 10.5, fill: "#8b5cf6" },
];

// ── Custom tooltip ──
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function Tip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-lg px-3 py-2.5 text-xs">
      <p className="font-semibold text-slate-700 mb-1">{label}</p>
      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
      {payload.map((p: any, i: number) => (
        <div key={i} className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: p.color ?? p.fill }} />
          <span className="text-slate-600">{p.name}:</span>
          <span className="font-semibold text-slate-900">{p.value}</span>
        </div>
      ))}
    </div>
  );
}

// ── Components ──
export function FuelTrendChart({ data = DUMMY_FUEL }: { data?: FuelDay[] }) {
  const hasData = data.length > 0 && data.some(d => d.konsumsi > 0);
  const chartData = hasData ? data : DUMMY_FUEL;

  return (
    <ResponsiveContainer width="100%" height={160}>
      <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="fuelGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#10b981" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#10b981" stopOpacity={0}   />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
        <XAxis dataKey="day"      tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
        <YAxis                    tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
        <Tooltip content={<Tip />} />
        <Area
          type="monotone"
          dataKey="konsumsi"
          name="Konsumsi (L)"
          stroke="#10b981"
          strokeWidth={2}
          fill="url(#fuelGrad)"
          dot={{ r: 3, fill: "#10b981", strokeWidth: 0 }}
          activeDot={{ r: 5 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function EfficiencyChart({ data = DUMMY_EFF }: { data?: EffCat[] }) {
  const hasData = data.length > 0 && data.some(d => d.value > 0);
  const chartData = hasData ? data : DUMMY_EFF;

  return (
    <ResponsiveContainer width="100%" height={160}>
      <BarChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
        <XAxis dataKey="name"    tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
        <YAxis                   tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} domain={[0, 15]} />
        <Tooltip content={<Tip />} cursor={{ fill: "#f8fafc" }} />
        <Bar dataKey="value" name="km/L" radius={[6, 6, 0, 0]} maxBarSize={40}>
          {chartData.map((entry, i) => (
            <Cell key={i} fill={entry.fill} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
