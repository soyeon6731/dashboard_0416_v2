import React, { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import ContractRateChart from './agency/ContractRateChart';
import DeviceInputRate from './agency/DeviceInputRate';
import RetailWholesaleInput from './agency/RetailWholesaleInput';
import DailyAgencyInput from './agency/DailyAgencyInput';

export default function AgencyDashboard({ data }) {
  // Extract unique agency names
  const agencies = useMemo(() => {
    if (!data) return [];
    const nameSet = new Set();
    data.forEach(row => {
      if (row['대리점명']) {
        nameSet.add(row['대리점명']);
      }
    });
    return Array.from(nameSet).sort();
  }, [data]);

  const [selectedAgency, setSelectedAgency] = useState(agencies[0] || '');

  // Filter data for the selected agency
  const agencyData = useMemo(() => {
    if (!data || !selectedAgency) return [];
    return data.filter(row => row['대리점명'] === selectedAgency);
  }, [data, selectedAgency]);

  if (!data || data.length === 0) return null;

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      {/* Header & Dropdown Filter */}
      <div className="glass-card flex justify-between items-center bg-white shadow-sm border border-gray-200">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">대리점 개별 심층 분석</h2>
          <p className="text-secondary font-medium">선택한 대리점의 일자별/단말별 세부 입력 성과를 확인합니다.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-lg border border-gray-300">
            <Search size={20} className="text-gray-500" />
            <select 
              value={selectedAgency} 
              onChange={(e) => setSelectedAgency(e.target.value)}
              className="bg-transparent border-none outline-none text-lg font-bold text-gray-800 cursor-pointer min-w-[200px]"
            >
              <option value="" disabled>대리점을 선택하세요</option>
              {agencies.map(agency => (
                <option key={agency} value={agency}>{agency}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {!selectedAgency ? (
        <div className="flex justify-center items-center font-bold text-xl text-gray-400" style={{ minHeight: '16rem' }}>
          대리점을 선택해주세요.
        </div>
      ) : agencyData.length === 0 ? (
        <div className="flex justify-center items-center font-bold text-xl text-gray-400" style={{ minHeight: '16rem' }}>
          해당 대리점의 데이터가 없습니다.
        </div>
      ) : (
        <div className="grid-dashboard">
          {/* Top Row: Contract Type & Retail/Wholesale */}
          <ContractRateChart data={agencyData} agencyName={selectedAgency} />
          <RetailWholesaleInput data={agencyData} agencyName={selectedAgency} />

          {/* Middle Row: Device Top 10 */}
          <DeviceInputRate data={agencyData} />

          {/* Bottom Row: Daily Trend */}
          <DailyAgencyInput data={agencyData} />
        </div>
      )}
    </div>
  );
}
