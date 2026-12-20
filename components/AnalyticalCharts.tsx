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
        <h4 className="text-xs font-medium tracking-wide text-[#252c36]">
          RP-HPLC UV-214 nm Trace · Synthetic Demo ({lotNumber})
        </h4>
        <span className="font-mono-data text-[11px] text-[#525c6b]">mAU vs. min</span>
      </div>
      <div className="h-[220px] w-full bg-[#f2f0eb] border border-[#ded9cf] p-3">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id={`hplcGrad-${lotNumber}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0e6f75" stopOpacity={0.28} />
                <stop offset="95%" stopColor="#0e6f75" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#ded9cf" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="timeMin"
              tick={{ fontSize: 10, fill: '#3f4856' }}
              tickFormatter={(v) => `${v}m`}
              axisLine={{ stroke: '#c8c1b4' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 10, fill: '#3f4856' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#08101c',
                border: '1px solid #1e3047',
                borderRadius: 0,
                color: '#f5f3ee',
                fontSize: 12,
              }}
              formatter={(value: unknown) => [`${value} mAU`, 'UV-214 nm']}
              labelFormatter={(label) => `RT: ${label} min`}
            />
            <Area
              type="monotone"
              dataKey="uv214"
              stroke="#0e6f75"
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
        <h4 className="text-xs font-medium tracking-wide text-[#252c36]">
          ESI-MS Charge Envelope · Synthetic Demo
        </h4>
        <span className="font-mono-data text-[11px] text-[#525c6b]">
          Calc. MW {theoreticalDa.toFixed(2)} Da
        </span>
      </div>
      <div className="h-[220px] w-full bg-[#f2f0eb] border border-[#ded9cf] p-3">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
            <CartesianGrid stroke="#ded9cf" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 10, fill: '#3f4856' }}
              axisLine={{ stroke: '#c8c1b4' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 10, fill: '#3f4856' }}
              axisLine={false}
              tickLine={false}
              domain={[0, 110]}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#08101c',
                border: '1px solid #1e3047',
                borderRadius: 0,
                color: '#f5f3ee',
                fontSize: 12,
              }}
              formatter={(value: unknown) => [`${value}%`, 'Rel. Intensity']}
            />
            <Bar dataKey="intensity" fill="#0e1a2b" maxBarSize={36} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
