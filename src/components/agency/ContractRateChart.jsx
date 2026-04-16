import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LabelList } from 'recharts';

export default function ContractRateChart({ data, agencyName }) {
  const chartData = useMemo(() => {
    if (!data || data.length === 0) return [];

    let optCount = 0, optInput = 0;
    let pubCount = 0, pubInput = 0;

    data.forEach(row => {
      const hasSub = (Number(row['유통망추가지원금액']) || 0) > 0;
      const isOption = String(row['선택약정할인가입여부']).toUpperCase() === 'Y';
      const isPublic = String(row['지원금공시단말여부']).toUpperCase() === 'Y';

      if (isOption) {
        optCount++;
        if (hasSub) optInput++;
      }
      if (isPublic) {
        pubCount++;
        if (hasSub) pubInput++;
      }
    });

    const optRate = optCount > 0 ? ((optInput / optCount) * 100).toFixed(1) : 0;
    const pubRate = pubCount > 0 ? ((pubInput / pubCount) * 100).toFixed(1) : 0;

    return [
      { name: '선택약정(선약)', rate: Number(optRate), count: optCount },
      { name: '공시지원금(공시)', rate: Number(pubRate), count: pubCount }
    ];
  }, [data]);

  return (
    <div className="glass-card animate-fade-in flex flex-col" style={{ gridColumn: 'span 6', minHeight: '22rem' }}>
      <div className="mb-4">
        <h3 className="text-xl font-bold border-b-2 border-gray-200 pb-2">유형별 추가지원금 입력률</h3>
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
                <Cell key={`cell-${idx}`} fill={idx === 0 ? '#7c3aed' : '#d97706'} />
              ))}
              <LabelList dataKey="rate" position="top" formatter={(val) => `${val}%`} fill="#0f172a" fontSize={16} fontWeight="bold" />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
