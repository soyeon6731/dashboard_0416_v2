import React, { useMemo } from 'react';

export default function InputRateMatrix({ data }) {
  const matrixData = useMemo(() => {
    if (!data || data.length === 0) return [];

    const categories = ['전 채널', '소매', '도매', 'O2O', '무코드'];
    const summary = {};

    categories.forEach(cat => {
      summary[cat] = {};
    });

    data.forEach(row => {
      const team = (row['마케팅팀코드'] !== undefined && row['마케팅팀코드'] !== null) 
        ? String(row['마케팅팀코드']) : '알수없음';
      
      const channelStr = String(row['판매채널명'] || '').toUpperCase();
      let category = '무코드';
      if (channelStr.includes('소매')) category = '소매';
      else if (channelStr.includes('일반도매')) category = '도매';
      else if (channelStr.includes('O2O')) category = 'O2O';

      const hasSub = (Number(row['유통망추가지원금액']) || 0) > 0;
      const isOption = String(row['선택약정할인가입여부']).toUpperCase() === 'Y';
      const isPublic = String(row['지원금공시단말여부']).toUpperCase() === 'Y';

      // Helper to init and add data
      const addData = (cat, tm) => {
        if (!summary[cat][tm]) {
          summary[cat][tm] = { 
            totalCount: 0, totalInput: 0, 
            optionCount: 0, optionInput: 0, 
            publicCount: 0, publicInput: 0 
          };
        }
        summary[cat][tm].totalCount++;
        if (hasSub) summary[cat][tm].totalInput++;
        if (isOption) {
          summary[cat][tm].optionCount++;
          if (hasSub) summary[cat][tm].optionInput++;
        }
        if (isPublic) {
          summary[cat][tm].publicCount++;
          if (hasSub) summary[cat][tm].publicInput++;
        }
      };

      addData(category, team);
      addData('전 채널', team);
    });

    // Flatten for rendering
    const rows = [];
    categories.forEach(cat => {
      Object.keys(summary[cat]).sort().forEach((team, tIdx) => {
        const stats = summary[cat][team];
        const calcRate = (input, total) => total > 0 ? Number(((input / total) * 100).toFixed(1)) : 0;
        
        rows.push({
          isGroupStart: tIdx === 0,
          isGroupEnd: tIdx === Object.keys(summary[cat]).length - 1,
          rowSpan: Object.keys(summary[cat]).length,
          category: cat,
          team,
          totalCount: stats.totalCount,
          totalRate: calcRate(stats.totalInput, stats.totalCount),
          optionRate: calcRate(stats.optionInput, stats.optionCount),
          publicRate: calcRate(stats.publicInput, stats.publicCount),
        });
      });
    });

    return rows;
  }, [data]);

  // Light theme heatmap colors
  const getBackgroundColor = (rate) => {
    if (rate === 0) return '#f8fafc'; // empty gray
    if (rate < 50) return '#fee2e2'; // light red
    if (rate < 80) return '#fef3c7'; // light yellow
    return '#d1fae5'; // light green
  };

  const getTextColor = (rate) => {
    if (rate === 0) return '#94a3b8'; // muted gray
    if (rate < 50) return '#b91c1c'; // dark red
    if (rate < 80) return '#b45309'; // dark yellow
    return '#047857'; // dark green
  };

  if (!matrixData || matrixData.length === 0) return null;

  return (
    <div className="glass-card animate-fade-in col-span-12 overflow-x-auto" style={{ marginBottom: '1.5rem', borderTop: '4px solid #2563eb' }}>
      <h3 className="text-2xl font-bold mb-4">채널 x 팀 단위 세부 매트릭스</h3>
      <p className="text-secondary mb-4 font-medium">채널 구분에 따라 각 팀의 종합/선약/공시 세부 입력률을 확인하세요. 색상이 달성도(빨강/노랑/초록)를 나타냅니다.</p>
      
      <table className="w-full text-center border-collapse border border-gray-300">
        <thead>
          <tr className="bg-gray-100 text-gray-800 border-b-2 border-gray-400">
            <th className="py-4 px-3 font-extrabold text-lg">채널 구분</th>
            <th className="py-4 px-3 font-extrabold text-lg border-r-2 border-gray-400">담당 팀</th>
            <th className="py-4 px-3 font-extrabold text-lg"> H/S 실적 </th>
            <th className="py-4 px-3 font-extrabold text-xl border-l border-gray-300">전체 입력률</th>
            <th className="py-4 px-3 font-extrabold text-xl border-l border-gray-300">선택약정 입력률</th>
            <th className="py-4 px-3 font-extrabold text-xl border-l border-gray-300">공시 입력률</th>
          </tr>
        </thead>
        <tbody>
          {matrixData.map((row, idx) => (
            <tr key={`${row.category}-${row.team}`} className={`hover:bg-gray-50 transition border-b ${row.isGroupEnd ? 'border-b-4 border-gray-400' : 'border-gray-200'}`}>
              {row.isGroupStart && (
                <td rowSpan={row.rowSpan} className="py-4 px-3 font-extrabold text-xl border-r-2 border-gray-400 align-middle bg-gray-50">
                  {row.category}
                </td>
              )}
              <td className="py-4 px-3 font-bold text-lg border-r-2 border-gray-400 text-gray-700 bg-white">
                {row.team}
              </td>
              <td className="py-4 px-3 font-semibold text-lg text-gray-800 bg-white">
                {row.totalCount.toLocaleString()}건
              </td>
              <td className="py-4 px-3 font-extrabold text-xl border-l border-gray-300" style={{ backgroundColor: getBackgroundColor(row.totalRate), color: getTextColor(row.totalRate) }}>
                {row.totalRate > 0 ? `${row.totalRate}%` : '-'}
              </td>
              <td className="py-4 px-3 font-extrabold text-xl border-l border-gray-300" style={{ backgroundColor: getBackgroundColor(row.optionRate), color: getTextColor(row.optionRate) }}>
                {row.optionRate > 0 ? `${row.optionRate}%` : '-'}
              </td>
              <td className="py-4 px-3 font-extrabold text-xl border-l border-gray-300" style={{ backgroundColor: getBackgroundColor(row.publicRate), color: getTextColor(row.publicRate) }}>
                {row.publicRate > 0 ? `${row.publicRate}%` : '-'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
