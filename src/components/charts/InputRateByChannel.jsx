import React, { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LabelList } from 'recharts';

export default function InputRateByChannel({ data }) {
  const [filterType, setFilterType] = useState('ALL'); // ALL, OPTION, PUBLIC

  const chartData = useMemo(() => {
    if (!data || data.length === 0) return [];

    let rawData = data;
    if (filterType === 'OPTION') { // 선약
      rawData = data.filter(row => String(row['선택약정할인가입여부']).toUpperCase() === 'Y');
    } else if (filterType === 'PUBLIC') { // 공시
      rawData = data.filter(row => String(row['지원금공시단말여부']).toUpperCase() === 'Y');
    }

    const channelStats = {
      '전채널': { count: 0, input: 0 },
      '소매': { count: 0, input: 0 },
      '도매': { count: 0, input: 0 },
      'O2O': { count: 0, input: 0 },
      '무코드': { count: 0, input: 0 },
    };

    rawData.forEach(row => {
      const channelStr = String(row['판매채널명'] || '').toUpperCase();
      const hasSub = (Number(row['유통망추가지원금액']) || 0) > 0;

      let category = '무코드';
      if (channelStr.includes('소매')) {
        category = '소매';
      } else if (channelStr.includes('일반도매')) {
        category = '도매';
      } else if (channelStr.includes('O2O')) {
        category = 'O2O';
      }

      // Add to specific channel
      channelStats[category].count++;
      if (hasSub) channelStats[category].input++;

      // Always add to All channels
      channelStats['전채널'].count++;
      if (hasSub) channelStats['전채널'].input++;
    });

    const categories = ['전채널', '소매', '도매', 'O2O', '무코드'];
    const result = categories.map(cat => {
      const total = channelStats[cat].count;
      const rate = total > 0 ? ((channelStats[cat].input / total) * 100).toFixed(1) : 0;
      return {
        name: cat,
        rate: Number(rate),
        total,
      };
    });

    return result;
  }, [data, filterType]);

  if (!chartData || chartData.length === 0) return null;

  return (
    <div className="glass-card animate-fade-in col-span-12 h-96 flex flex-col">
      <div className="flex justify-between items-center mb-6 border-b-2 border-gray-200 pb-4">
        <h3 className="text-2xl font-bold">채널별 입력률 구분 차트 (%)</h3>
        
        <div className="flex bg-gray-100 rounded-md p-1 border border-gray-300">
          <button 
            className={`px-5 py-2 rounded text-base font-bold transition ${filterType === 'ALL' ? 'bg-accent-primary text-white shadow' : 'text-gray-600 hover:text-black'}`}
            onClick={() => setFilterType('ALL')}
          >
            전체 종합
          </button>
          <button 
            className={`px-5 py-2 rounded text-base font-bold transition ${filterType === 'OPTION' ? 'bg-accent-secondary text-white shadow' : 'text-gray-600 hover:text-black'}`}
            onClick={() => setFilterType('OPTION')}
          >
            선택약정(선약)
          </button>
          <button 
            className={`px-5 py-2 rounded text-base font-bold transition ${filterType === 'PUBLIC' ? 'bg-accent-warning text-white shadow' : 'text-gray-600 hover:text-black'}`}
            onClick={() => setFilterType('PUBLIC')}
          >
            공시지원금(공시)
          </button>
        </div>
      </div>

      <div className="flex-1 w-full min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
            <XAxis dataKey="name" stroke="#475569" tick={{ fill: '#1e293b', fontSize: 16, fontWeight: 'bold' }} />
            <YAxis stroke="#475569" domain={[0, 100]} tick={{ fill: '#475569', fontSize: 14 }} tickFormatter={(val) => `${val}%`} />
            <Tooltip 
              cursor={{ fill: 'rgba(0, 0, 0, 0.05)' }}
              contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '8px' }}
              itemStyle={{ color: '#0f172a', fontWeight: 'bold' }}
              formatter={(value, name, props) => [`${value}% (총 ${props.payload.total.toLocaleString()}건)`, '입력률']}
            />
            <Bar dataKey="rate" name="입력률" radius={[8, 8, 0, 0]} barSize={90}>
               {chartData.map((entry, index) => {
                 let color = '#2563eb'; // default blue
                 if (entry.rate < 50) color = '#dc2626'; // danger red
                 else if (entry.rate < 80) color = '#d97706'; // warning orange
                 else color = '#059669'; // success green
                 
                 // Highlight '전채널' globally
                 if (index === 0) color = '#7c3aed'; // purple

                 return <Cell key={`cell-${index}`} fill={color} />;
               })}
               <LabelList dataKey="rate" position="top" formatter={(val) => `${val}%`} fill="#0f172a" fontSize={18} fontWeight="bold" />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
