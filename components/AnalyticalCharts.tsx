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
        <h4 className="text-[12px] font-medium tracking-[0.02em] text-ink">
          RP-HPLC UV-214 nm Trace · Synthetic Demo ({lotNumber})
        </h4>
        <span className="font-mono text-[11px] text-muted tabular-nums">
          mAU vs. min
        </span>
      </div>
      <div className="h-[230px] w-full bg-mineral border border-hairline-strong p-3 rounded-[2px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id={`hplcGrad-${lotNumber}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#193C40" stopOpacity={0.26} />
                <stop offset="95%" stopColor="#193C40" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#DCD8CE" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="timeMin"
              tick={{ fontSize: 10, fill: '#4A555E' }}
              tickFormatter={(v) => `${v}m`}
              axisLine={{ stroke: '#C8C3B8' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 10, fill: '#4A555E' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#111C25',
                border: '1px solid #2A3844',
                borderRadius: 2,
                color: '#FAF9F5',
                fontSize: 12,
              }}
              formatter={(value: unknown) => [`${value} mAU`, 'UV-214 nm']}
              labelFormatter={(label) => `RT: ${label} min`}
            />
            <Area
              type="monotone"
              dataKey="uv214"
              stroke="#193C40"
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
        <h4 className="text-[12px] font-medium tracking-[0.02em] text-ink">
          ESI-MS Charge Envelope · Synthetic Demo
        </h4>
        <span className="font-mono text-[11px] text-muted tabular-nums">
          Calc. MW {theoreticalDa.toFixed(2)} Da
        </span>
      </div>
      <div className="h-[230px] w-full bg-mineral border border-hairline-strong p-3 rounded-[2px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
            <CartesianGrid stroke="#DCD8CE" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 10, fill: '#4A555E' }}
              axisLine={{ stroke: '#C8C3B8' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 10, fill: '#4A555E' }}
              axisLine={false}
              tickLine={false}
              domain={[0, 110]}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#111C25',
                border: '1px solid #2A3844',
                borderRadius: 2,
                color: '#FAF9F5',
                fontSize: 12,
              }}
              formatter={(value: unknown) => [`${value}%`, 'Rel. Intensity']}
            />
            <Bar
              dataKey="intensity"
              fill="#B69A76"
              maxBarSize={36}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
