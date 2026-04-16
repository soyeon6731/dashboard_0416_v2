import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LabelList } from 'recharts';

export default function RetailWholesaleInput({ data, agencyName }) {
  const chartData = useMemo(() => {
    if (!data || data.length === 0) return [];

    const stats = {
      '소매': { count: 0, input: 0 },
      '도매': { count: 0, input: 0 }
    };

    data.forEach(row => {
      const channelStr = String(row['판매채널명'] || '').toUpperCase();
      const hasSub = (Number(row['유통망추가지원금액']) || 0) > 0;

      if (channelStr.includes('소매')) {
        stats['소매'].count++;
        if (hasSub) stats['소매'].input++;
      } else if (channelStr.includes('일반도매')) {
        stats['도매'].count++;
        if (hasSub) stats['도매'].input++;
      }
    });

    const getRate = (item) => item.count > 0 ? Number(((item.input / item.count) * 100).toFixed(1)) : 0;

    return [
      { name: '소매', rate: getRate(stats['소매']), count: stats['소매'].count },
      { name: '일반도매', rate: getRate(stats['도매']), count: stats['도매'].count }
    ];
  }, [data]);

  return (
    <div className="glass-card animate-fade-in flex flex-col" style={{ gridColumn: 'span 6', minHeight: '22rem' }}>
      <div className="mb-4">
        <h3 className="text-xl font-bold border-b-2 border-gray-200 pb-2">소매 vs 도매 채널 입력률 차이</h3>
      </div>
      <div className="flex-1 w-full min-h-0 bg-gray-50 rounded-lg p-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
            <XAxis dataKey="name" stroke="#475569" tick={{ fill: '#1e293b', fontSize: 14, fontWeight: 'bold' }} />
            <YAxis stroke="#475569" domain={[0, 100]} tickFormatter={(val) => `${val}%`} tick={{ fill: '#475569' }} />
            <Tooltip 
              cursor={{ fill: 'rgba(0,0,0,0.05)' }}
              contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              itemStyle={{ color: '#0f172a', fontWeight: 'bold' }}
              formatter={(val, name, props) => [`${val}% (총 ${props.payload.count.toLocaleString()}건)`, '입력률']}
            />
            <Bar dataKey="rate" name="입력률" radius={[8, 8, 0, 0]} barSize={80}>
              {chartData.map((entry, idx) => (
                <Cell key={`cell-${idx}`} fill={idx === 0 ? '#10b981' : '#2563eb'} />
              ))}
              <LabelList dataKey="rate" position="top" formatter={(val) => `${val}%`} fill="#0f172a" fontSize={16} fontWeight="bold" />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
