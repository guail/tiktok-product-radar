// src/pages/BatchImportPage.jsx
import React, { useState } from 'react';
import { uploadProductsFile } from '../api';

export default function BatchImportPage() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
      setUploadResult(null); // 重置结果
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
      const res = await uploadProductsFile(selectedFile);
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
        批量导入商品
      </h1>
      
      <div style={{ marginBottom: '20px' }}>
        <p>请选择一个格式正确的 Excel (.xlsx) 或 CSV (.csv) 文件进行上传。</p>
        <p>文件第一行必须是表头，且包含以下列：pid, name, image, price, shop_name, sales, commission_rate, free_sample</p>
        <input type="file" accept=".csv, .xlsx" onChange={handleFileChange} />
      </div>
      
      <button onClick={handleUpload} disabled={isUploading || !selectedFile} style={{
          padding: '10px 20px', border: 'none', borderRadius: '6px', color: 'white',
          fontWeight: 'bold', cursor: 'pointer', background: 'linear-gradient(45deg, #002FA7, #6A82FB)',
      }}>
        {isUploading ? '正在上传和处理...' : '开始导入'}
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
            {uploadResult.log.length > 0 ? uploadResult.log.join('\n') : '无错误信息。'}
          </pre>
        </div>
      )}
    </div>
  );
}