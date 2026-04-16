import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LabelList } from 'recharts';

export default function DeviceInputRate({ data }) {
  const chartData = useMemo(() => {
    if (!data || data.length === 0) return [];

    const deviceMap = {};

    data.forEach(row => {
      const device = row['대표단말기모델명'];
      if (!device) return;

      if (!deviceMap[device]) {
        deviceMap[device] = { name: device, totalCount: 0, inputCount: 0, optCount: 0, optInput: 0, pubCount: 0, pubInput: 0 };
      }

      const hasSub = (Number(row['유통망추가지원금액']) || 0) > 0;
      const isOption = String(row['선택약정할인가입여부']).toUpperCase() === 'Y';
      const isPublic = String(row['지원금공시단말여부']).toUpperCase() === 'Y';

      deviceMap[device].totalCount++;
      if (hasSub) deviceMap[device].inputCount++;
      
      if (isOption) {
        deviceMap[device].optCount++;
        if (hasSub) deviceMap[device].optInput++;
      }
      if (isPublic) {
        deviceMap[device].pubCount++;
        if (hasSub) deviceMap[device].pubInput++;
      }
    });

    const list = Object.values(deviceMap)
      .sort((a, b) => b.totalCount - a.totalCount) // Sort by sales volume
      .slice(0, 10) // Top 10 devices
      .map(d => ({
        name: d.name,
        count: d.totalCount,
        rate: d.totalCount > 0 ? Number(((d.inputCount / d.totalCount) * 100).toFixed(1)) : 0,
        optRate: d.optCount > 0 ? Number(((d.optInput / d.optCount) * 100).toFixed(1)) : 0,
        pubRate: d.pubCount > 0 ? Number(((d.pubInput / d.pubCount) * 100).toFixed(1)) : 0
      }));

    return list;
  }, [data]);

  if (!chartData || chartData.length === 0) return null;

  return (
    <div className="glass-card animate-fade-in flex flex-col" style={{ gridColumn: 'span 12', minHeight: '32rem' }}>
      <div className="mb-4">
        <h3 className="text-xl font-bold border-b-2 border-gray-200 pb-2">인기 단말기 실적 및 입력률 (Top 10)</h3>
        <p className="text-sm font-medium text-secondary mt-2">판매건수 상위 10개 모델의 종류에 따른 종합 입력률</p>
      </div>
      <div className="flex-1 w-full min-h-0 bg-gray-50 rounded-lg p-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} layout="vertical" margin={{ top: 10, right: 30, left: 20, bottom: 5 }}>
            <XAxis type="number" stroke="#475569" domain={[0, 100]} tickFormatter={(val) => `${val}%`} tick={{ fill: '#475569' }} />
            <YAxis type="category" dataKey="name" stroke="#475569" width={140} tick={{ fill: '#1e293b', fontSize: 13, fontWeight: 'bold' }} />
            <Tooltip 
              cursor={{ fill: 'rgba(0,0,0,0.05)' }}
              contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              itemStyle={{ color: '#0f172a', fontWeight: 'bold' }}
              formatter={(val, name, props) => {
                if (name === 'rate') return [`${val}% (총 ${props.payload.count.toLocaleString()}건 판매)`, '종합 입력률'];
                return [val + '%', name];
              }}
            />
            <Bar dataKey="rate" name="종합 입력률" radius={[0, 4, 4, 0]} barSize={25}>
              {chartData.map((entry, idx) => (
                <Cell key={`cell-${idx}`} fill={entry.rate < 50 ? '#ef4444' : entry.rate < 80 ? '#f59e0b' : '#10b981'} />
              ))}
              <LabelList dataKey="rate" position="right" formatter={(val) => `${val}%`} fill="#0f172a" fontSize={13} fontWeight="bold" />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
