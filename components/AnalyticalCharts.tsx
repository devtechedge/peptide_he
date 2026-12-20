'use client';

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ChromatogramPoint, MassSpecPeak } from '@/lib/domain/types';

export function HplcChart({
  data,
  lotNumber,
}: {
  data: ChromatogramPoint[];
  lotNumber: string;
}) {
  return (
    <div className="w-full">
      <div className="flex items-baseline justify-between gap-4 mb-3">
        <h4 className="text-xs font-medium tracking-wide text-slate-700">
          RP-HPLC UV-214 nm Trace · Synthetic Demo ({lotNumber})
        </h4>
        <span className="font-mono-data text-[11px] text-slate-500">mAU vs. min</span>
      </div>
      <div className="h-[210px] w-full bg-[#f8fafc] border border-[#e1e6ed] p-3">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id={`hplcGrad-${lotNumber}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0ea5b7" stopOpacity={0.28} />
                <stop offset="95%" stopColor="#0ea5b7" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="timeMin"
              tick={{ fontSize: 10, fill: '#475569' }}
              tickFormatter={(v) => `${v}m`}
              axisLine={{ stroke: '#cbd5e1' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 10, fill: '#475569' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#06080d',
                border: '1px solid #1b2434',
                borderRadius: 0,
                color: '#f8fafc',
                fontSize: 12,
              }}
              formatter={(value: unknown) => [`${value} mAU`, 'UV-214 nm']}
              labelFormatter={(label) => `RT: ${label} min`}
            />
            <Area
              type="monotone"
              dataKey="uv214"
              stroke="#0ea5b7"
              strokeWidth={1.75}
              fill={`url(#hplcGrad-${lotNumber})`}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function MassSpecChart({
  data,
  theoreticalDa,
}: {
  data: MassSpecPeak[];
  theoreticalDa: number;
}) {
  return (
    <div className="w-full">
      <div className="flex items-baseline justify-between gap-4 mb-3">
        <h4 className="text-xs font-medium tracking-wide text-slate-700">
          ESI-MS Charge Envelope · Synthetic Demo
        </h4>
        <span className="font-mono-data text-[11px] text-slate-500">
          Calc. MW {theoreticalDa.toFixed(2)} Da
        </span>
      </div>
      <div className="h-[210px] w-full bg-[#f8fafc] border border-[#e1e6ed] p-3">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
            <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 10, fill: '#475569' }}
              axisLine={{ stroke: '#cbd5e1' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 10, fill: '#475569' }}
              axisLine={false}
              tickLine={false}
              domain={[0, 110]}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#06080d',
                border: '1px solid #1b2434',
                borderRadius: 0,
                color: '#f8fafc',
                fontSize: 12,
              }}
              formatter={(value: unknown) => [`${value}%`, 'Rel. Intensity']}
            />
            <Bar dataKey="intensity" fill="#1b2434" maxBarSize={36} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
