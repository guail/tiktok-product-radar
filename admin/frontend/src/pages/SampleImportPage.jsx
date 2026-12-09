// src/pages/SampleImportPage.jsx
import React, { useState } from 'react';
import { uploadSamplesFile } from '../api';

export default function SampleImportPage() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [addToPool, setAddToPool] = useState(true); // 新增状态，默认为是

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
      setUploadResult(null); // 选择新文件时重置结果
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      alert('请先选择一个文件！');
      return;
    }
    setIsUploading(true);
    setUploadResult(null);
    try {
      // 调用新的 API 函数，并传入 addToPool 状态
      const res = await uploadSamplesFile(selectedFile, addToPool);
      setUploadResult(res.data);
    } catch (error) {
      const errorDetail = error.response?.data?.detail || error.message;
      setUploadResult({
        success_count: 0,
        fail_count: 'N/A',
        log: [`上传失败: ${errorDetail}`],
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div style={{ background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
      <h1 style={{ color: '#002FA7', borderBottom: '2px solid #f0f2f5', paddingBottom: '16px', margin: '0 0 24px 0' }}>
        批量导入样品
      </h1>
      
      <div style={{ marginBottom: '20px' }}>
        <p>请选择一个格式为“日期, PID, 负责人...”的 Excel (.xlsx) 或 CSV (.csv) 文件进行上传。</p>
        <input type="file" accept=".csv, .xlsx" onChange={handleFileChange} />
      </div>
      
      {/* 新增的单选按钮 */}
      <div style={{ marginBottom: '20px' }}>
        <strong>导入后是否同步到商品池？</strong>
        <label style={{ marginLeft: '15px', cursor: 'pointer' }}>
          <input type="radio" name="addToPool" checked={addToPool === true} onChange={() => setAddToPool(true)} />
          是
        </label>
        <label style={{ marginLeft: '15px', cursor: 'pointer' }}>
          <input type="radio" name="addToPool" checked={addToPool === false} onChange={() => setAddToPool(false)} />
          否
        </label>
      </div>
      
      <button 
        onClick={handleUpload} 
        disabled={isUploading || !selectedFile} 
        style={{
          padding: '10px 20px', 
          border: 'none', 
          borderRadius: '6px', 
          color: 'white',
          fontWeight: 'bold', 
          cursor: 'pointer', 
          background: 'linear-gradient(45deg, #002FA7, #6A82FB)',
          fontSize: '14px',
        }}
      >
        {isUploading ? '正在处理...' : '开始导入样品'}
      </button>

      {uploadResult && (
        <div style={{ marginTop: '30px', borderTop: '2px solid #f0f2f5', paddingTop: '20px' }}>
          <h3>导入结果日志</h3>
          <p style={{ color: 'green', fontWeight: 'bold' }}>成功: {uploadResult.success_count} 条</p>
          <p style={{ color: 'red', fontWeight: 'bold' }}>失败: {uploadResult.fail_count} 条</p>
          <h4>详细日志:</h4>
          <pre style={{ 
            background: '#f7f7f7', 
            border: '1px solid #ddd', 
            padding: '15px', 
            borderRadius: '6px', 
            maxHeight: '400px', 
            overflowY: 'auto',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-all'
          }}>
            {uploadResult.log && uploadResult.log.length > 0 ? uploadResult.log.join('\n') : '无错误信息。'}
          </pre>
        </div>
      )}
    </div>
  );
}