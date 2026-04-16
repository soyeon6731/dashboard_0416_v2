import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function DailyAgencyInput({ data }) {
  const chartData = useMemo(() => {
    if (!data || data.length === 0) return [];

    const dateMap = {};

    data.forEach(row => {
      const rawDate = row['변경처리일자'];
      const dateKey = (rawDate !== undefined && rawDate !== null) ? String(rawDate) : '0';
      
      let formattedDate = dateKey;
      if (dateKey.length === 8 && !isNaN(Number(dateKey))) {
        formattedDate = `${dateKey.substring(4, 6)}-${dateKey.substring(6, 8)}`;
      }

      if (!dateMap[formattedDate]) {
        dateMap[formattedDate] = { name: formattedDate, sortKey: dateKey, totalCount: 0, inputCount: 0 };
      }

      const hasSub = (Number(row['유통망추가지원금액']) || 0) > 0;
      
      dateMap[formattedDate].totalCount++;
      if (hasSub) dateMap[formattedDate].inputCount++;
    });

    const list = Object.values(dateMap)
      .sort((a, b) => a.sortKey.localeCompare(b.sortKey))
      .map(d => ({
        name: d.name,
        count: d.totalCount,
        rate: d.totalCount > 0 ? Number(((d.inputCount / d.totalCount) * 100).toFixed(1)) : 0
      }));

    return list;
  }, [data]);

  if (!chartData || chartData.length === 0) return null;

  return (
    <div className="glass-card animate-fade-in flex flex-col" style={{ gridColumn: 'span 12', minHeight: '22rem' }}>
      <div className="mb-4">
        <h3 className="text-xl font-bold border-b-2 border-gray-200 pb-2">일자별 입력률 흐름 (Daily Trend)</h3>
        <p className="text-sm font-medium text-secondary mt-2">시간이 흐름에 따라 입력률이 개선되는지 파악합니다.</p>
      </div>
      <div className="flex-1 w-full min-h-0 bg-gray-50 rounded-lg p-4">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
            <defs>
              <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563eb" stopOpacity={0.5}/>
                <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" />
            <XAxis dataKey="name" stroke="#475569" tick={{ fill: '#1e293b', fontSize: 12, fontWeight: 'bold' }} />
            <YAxis stroke="#475569" domain={[0, 100]} tickFormatter={(val) => `${val}%`} tick={{ fill: '#475569' }} />
            <Tooltip 
              cursor={{ stroke: '#94a3b8', strokeWidth: 1, strokeDasharray: '4 4' }}
              contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              itemStyle={{ color: '#0f172a', fontWeight: 'bold' }}
              formatter={(val, name, props) => {
                if (name === 'rate') return [`${val}% (이날 판매 ${props.payload.count.toLocaleString()}건)`, '입력률'];
                return [val, name];
              }}
            />
            <Area type="monotone" dataKey="rate" name="입력률" stroke="#2563eb" strokeWidth={3} fillOpacity={1} fill="url(#colorRate)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
