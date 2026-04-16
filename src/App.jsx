import React, { useState } from 'react';
import { BarChart3, Building2 } from 'lucide-react';
import FileUpload from './components/FileUpload';
import OverviewPanel from './components/OverviewPanel';
import InputRateByChannel from './components/charts/InputRateByChannel';
import InputRateMatrix from './components/charts/InputRateMatrix';
import InsightPanel from './components/InsightPanel';
import AgencyDashboard from './components/AgencyDashboard';

function App() {
  const [data, setData] = useState(null);
  const [currentTab, setCurrentTab] = useState('MAIN'); // MAIN | AGENCY

  return (
    <div className="app-container">
      <div className="container">
        <header className="header flex justify-between items-center bg-white p-4 rounded-xl shadow-sm mb-6 border border-gray-200">
          <div className="flex items-center gap-3">
            <BarChart3 size={32} className="text-accent-primary" />
            <h1 className="text-2xl font-black text-gray-800 m-0">입력률 추적 대시보드</h1>
          </div>
          {data && (
            <div className="flex bg-gray-100 p-1 rounded-lg border border-gray-200">
              <button 
                onClick={() => setCurrentTab('MAIN')}
                className={`px-6 py-2 rounded-md font-bold text-lg transition ${currentTab === 'MAIN' ? 'bg-white shadow text-accent-primary border-gray-200 border' : 'text-gray-500 hover:text-gray-800'}`}
              >
                전사 메인 현황
              </button>
              <button 
                onClick={() => setCurrentTab('AGENCY')}
                className={`px-6 py-2 rounded-md font-bold text-lg transition flex items-center gap-2 ${currentTab === 'AGENCY' ? 'bg-white shadow text-accent-secondary border-gray-200 border' : 'text-gray-500 hover:text-gray-800'}`}
              >
                <Building2 size={20} /> 대리점별 분석
              </button>
            </div>
          )}
        </header>

        {!data ? (
          <div className="empty-state animate-fade-in">
            <FileUpload onDataLoaded={setData} />
          </div>
        ) : (
          <div className="animate-fade-in">
            {currentTab === 'MAIN' ? (
              <div className="grid-dashboard">
                <OverviewPanel data={data} />
                <InputRateMatrix data={data} />
                <InputRateByChannel data={data} />
                <InsightPanel data={data} />
              </div>
            ) : (
              <AgencyDashboard data={data} />
            )}
            
            <div className="flex justify-center mt-12 pb-10">
              <button 
                onClick={() => setData(null)}
                className="px-8 py-3 rounded-xl font-bold text-lg bg-gray-800 text-white shadow hover:bg-gray-700 transition"
              >
                다른 데이터 파일(엑셀) 업로드
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
