import React, { useMemo } from 'react';
import { AlertCircle, CheckCircle2, TrendingDown } from 'lucide-react';

export default function InsightPanel({ data }) {
  const insights = useMemo(() => {
    if (!data || data.length === 0) return null;

    let totalUploads = data.length;
    let missingSubsidyCount = 0;
    const agencyMissingCount = {};
    const channelMissingCount = {};

    data.forEach(row => {
      // 유통망추가지원금액 입력이 비어있거나 0인 경우
      const subsidy = row['유통망추가지원금액'];
      const isMissing = subsidy === undefined || subsidy === null || subsidy === '' || Number(subsidy) === 0;

      if (isMissing) {
        missingSubsidyCount++;
        
        const agency = (row['마케팅팀코드'] !== undefined && row['마케팅팀코드'] !== null) ? String(row['마케팅팀코드']) : '알수없음';
        agencyMissingCount[agency] = (agencyMissingCount[agency] || 0) + 1;

        const channel = (row['판매채널명'] !== undefined && row['판매채널명'] !== null) ? String(row['판매채널명']) : '알수없음';
        channelMissingCount[channel] = (channelMissingCount[channel] || 0) + 1;
      }
    });

    const missingRate = (missingSubsidyCount / totalUploads) * 100;
    
    // 가장 누락이 많은 대리점 Top 3
    const topMissingAgencies = Object.entries(agencyMissingCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);

    // 가장 누락이 많은 채널 Top 2
    const topMissingChannels = Object.entries(channelMissingCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2);

    return {
      missingRate: missingRate.toFixed(1),
      missingCount: missingSubsidyCount,
      topMissingAgencies,
      topMissingChannels
    };
  }, [data]);

  if (!insights) return null;

  return (
    <div className="glass-card animate-fade-in col-span-6">
      <h3 className="mb-4 text-lg font-semibold flex items-center gap-2">
        <AlertCircle size={20} className="text-accent-warning" />
        입력률 저하 원인 분석 (추가지원금 누락 기준)
      </h3>
      
      <div className="flex flex-col gap-4">
        <div className="p-4 rounded-md" style={{ background: '#fffbeb', border: '1px solid #fcd34d' }}>
          <div className="flex items-center gap-2 mb-2">
            <TrendingDown size={22} className="text-accent-warning" />
            <span className="font-extrabold text-accent-warning text-lg">전체 누락률: {insights.missingRate}%</span>
          </div>
          <p className="text-base text-secondary font-medium">
            전체 {data.length.toLocaleString()}건 중 <strong>{insights.missingCount.toLocaleString()}건</strong>의 유통망추가지원금이 미입력 상태(또는 0원)입니다. 
          </p>
        </div>

        <div className="grid grid-cols-2 gap-6" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-sm">
            <h4 className="text-lg font-bold text-gray-800 mb-3 border-b-2 border-gray-200 pb-2">누락 최다 발생 팀</h4>
            <ul className="text-base flex flex-col gap-3 mt-2">
              {insights.topMissingAgencies.map((item, idx) => (
                <li key={idx} className="flex justify-between items-center bg-gray-50 border border-gray-100 p-3 rounded font-semibold text-gray-700">
                  <span>{item[0]}</span>
                  <span className="text-accent-danger font-extrabold text-lg">{item[1]}건 누락</span>
                </li>
              ))}
            </ul>
          </div>
          
          <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-sm">
            <h4 className="text-lg font-bold text-gray-800 mb-3 border-b-2 border-gray-200 pb-2">누락 발생 주요 판매채널</h4>
            <ul className="text-base flex flex-col gap-3 mt-2">
              {insights.topMissingChannels.map((item, idx) => (
                <li key={idx} className="flex justify-between items-center bg-gray-50 border border-gray-100 p-3 rounded font-semibold text-gray-700">
                  <span>{item[0]}</span>
                  <span className="text-accent-danger font-extrabold text-lg">{item[1]}건 누락</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {insights.missingRate < 5 ? (
          <p className="text-lg font-bold text-accent-success flex items-center gap-2 mt-4 bg-green-50 p-3 rounded">
            <CheckCircle2 size={24} /> 전반적인 입력 상태가 양호합니다!
          </p>
        ) : (
          <p className="text-base text-gray-500 font-medium mt-4 bg-gray-50 p-3 rounded border border-gray-200">
            * 위 표기된 팀 및 판매채널을 대상으로 추가지원금 입력 독려 및 점검 가이드를 배포할 것을 강력히 권장합니다.
          </p>
        )}
      </div>
    </div>
  );
}
