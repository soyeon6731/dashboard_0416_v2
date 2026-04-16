import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Label } from 'recharts';

export default function OverviewPanel({ data }) {
  const stats = useMemo(() => {
    if (!data || data.length === 0) return null;

    let totalCount = data.length;
    let totalInputCount = 0;

    const teamMap = {};

    data.forEach(row => {
      const subsidy = Number(row['유통망추가지원금액']) || 0;
      const hasInput = subsidy > 0;

      if (hasInput) {
        totalInputCount++;
      }

      const team = (row['마케팅팀코드'] !== undefined && row['마케팅팀코드'] !== null) 
        ? String(row['마케팅팀코드']) 
        : '미상';

      if (!teamMap[team]) {
        teamMap[team] = { team, count: 0, inputCount: 0 };
      }
      teamMap[team].count++;
      if (hasInput) {
        teamMap[team].inputCount++;
      }
    });

    const totalInputRate = totalCount > 0 ? Number(((totalInputCount / totalCount) * 100).toFixed(1)) : 0;

    // 팀이 적으니 식별자 이름순(코드순) 정렬
    const teamList = Object.values(teamMap)
      .map(t => ({
        ...t,
        inputRate: t.count > 0 ? Number(((t.inputCount / t.count) * 100).toFixed(1)) : 0
      }))
      .sort((a, b) => a.team.localeCompare(b.team));

    return {
      totalCount,
      totalInputRate,
      teamList
    };
  }, [data]);

  if (!stats) return null;

  const gaugeData = [
    { name: '입력완료', value: stats.totalInputRate },
    { name: '미입력', value: 100 - stats.totalInputRate }
  ];
  
  const getRateColor = (rate) => {
    if (rate >= 80) return '#059669'; // Success green
    if (rate >= 50) return '#d97706'; // Warning orange
    return '#dc2626'; // Danger red
  };

  const getBackgroundColor = (rate) => {
    if (rate >= 80) return '#ecfdf5'; // Light green
    if (rate >= 50) return '#fffbeb'; // Light orange
    return '#fef2f2'; // Light red
  };

  const getMessage = (rate) => {
    if (rate >= 80) return '아주 훌륭한 수준입니다 (우수)';
    if (rate >= 50) return '입력 독려가 필요합니다 (보통)';
    return '입력률이 심각합니다 (경고)';
  };

  const gaugeColor = getRateColor(stats.totalInputRate);

  return (
    <div className="col-span-12 grid grid-cols-12 gap-6" style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '1.5rem', marginBottom: '1.5rem' }}>
      
      {/* 1. 종합 게이지 차트 */}
      <div className="glass-card animate-fade-in col-span-12 lg:col-span-5 flex flex-col items-center justify-center" style={{ gridColumn: 'span 5' }}>
        <h3 className="text-2xl font-bold mb-2">전국 종합 평균 입력률</h3>
        <p className="text-secondary mb-4">총 누적 {stats.totalCount.toLocaleString()}건 중</p>
        
        <div style={{ width: '100%', height: '200px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={gaugeData}
                cx="50%"
                cy="85%"
                startAngle={180}
                endAngle={0}
                innerRadius={75}
                outerRadius={100}
                paddingAngle={0}
                dataKey="value"
                stroke="none"
              >
                <Cell fill={gaugeColor} />
                <Cell fill="#e2e8f0" />
                <Label 
                  value={`${stats.totalInputRate}%`} 
                  position="centerBottom" 
                  className="gauge-label"
                  style={{ fontSize: '3rem', fontWeight: '800', fill: gaugeColor, transform: 'translateY(-20px)' }}
                />
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
        <p className="text-center font-bold text-xl mt-[-20px]" style={{ color: gaugeColor }}>
          {getMessage(stats.totalInputRate)}
        </p>
      </div>

      {/* 2. 팀별 번호판 (상세 카드) */}
      <div className="glass-card animate-fade-in col-span-12 lg:col-span-7 flex flex-col" style={{ gridColumn: 'span 7' }}>
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-2xl font-bold">팀별 현황 요약</h3>
          <span className="text-secondary">팀 코드 오름차순</span>
        </div>
        
        <div className="flex-1 flex flex-col justify-center gap-4">
          {stats.teamList.map((team) => (
            <div 
              key={team.team} 
              className="flex justify-between items-center p-5 rounded-lg border-2 transition"
              style={{
                 borderColor: getRateColor(team.inputRate),
                 backgroundColor: getBackgroundColor(team.inputRate)
              }}
            >
              <div className="flex items-center gap-4">
                <span className="text-2xl font-extrabold" style={{ color: getRateColor(team.inputRate) }}>{team.team}</span>
              </div>
              <div className="flex gap-8 items-center text-right">
                <div>
                  <div className="text-sm text-secondary font-medium uppercase tracking-wide">판매건수</div>
                  <div className="text-xl font-bold text-gray-800">{team.count.toLocaleString()}건</div>
                </div>
                <div>
                  <div className="text-sm text-secondary font-medium uppercase tracking-wide">입력률</div>
                  <div className="text-3xl font-extrabold" style={{ color: getRateColor(team.inputRate) }}>{team.inputRate}%</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
