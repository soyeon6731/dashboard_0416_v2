import React, { useCallback, useState } from 'react';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import { UploadCloud, FileType } from 'lucide-react';
import './FileUpload.css';

export default function FileUpload({ onDataLoaded }) {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [fileName, setFileName] = useState('');

  const processData = (data) => {
    // Basic cleaning or transformation if necessary can go here
    onDataLoaded(data);
    setIsLoading(false);
  };

  const parseExcel = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const data = e.target.result;
      const workbook = XLSX.read(data, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      // Convert to JSON, using the first row as the header
      const json = XLSX.utils.sheet_to_json(worksheet);
      processData(json);
    };
    reader.readAsArrayBuffer(file);
  };

  const parseCSV = (file) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        processData(results.data);
      },
    });
  };

  const handleFile = (file) => {
    if (!file) return;
    setIsLoading(true);
    setFileName(file.name);
    
    if (file.name.endsWith('.csv')) {
      parseCSV(file);
    } else if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
      parseExcel(file);
    } else {
      alert('지원하지 않는 파일 형식입니다. CSV 또는 엑셀 파일을 업로드해주세요.');
      setIsLoading(false);
      setFileName('');
    }
  };

  const onDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, []);

  const onFileInput = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFile(e.target.files[0]);
    }
  };

  return (
    <div 
      className={`upload-container glass-card ${isDragging ? 'dragging' : ''}`}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <input 
        type="file" 
        id="fileInput" 
        className="hidden-input" 
        accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
        onChange={onFileInput}
      />
      <label htmlFor="fileInput" className="upload-label">
        <div className="upload-icon-wrapper">
          {isLoading ? (
            <div className="loader"></div>
          ) : (
            <UploadCloud size={48} className="upload-icon" />
          )}
        </div>
        <h3 className="upload-title">
          {isLoading ? '데이터 처리중...' : '데이터 파일 업로드'}
        </h3>
        <p className="upload-subtitle">
          {fileName ? (
            <span className="file-name"><FileType size={16}/> {fileName}</span>
          ) : (
            '클릭하여 파일을 선택하거나 이곳으로 드래그 하세요 (xlsx, csv)'
          )}
        </p>
      </label>
    </div>
  );
}
