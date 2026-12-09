// src/pages/ToolPage.jsx
import React from 'react';

export default function ToolPage() {
  return (
    <div style={{ 
      background: 'white', 
      padding: '24px', 
      borderRadius: '8px', 
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      height: 'calc(100vh - 120px)' // 计算高度以适应屏幕
    }}>
      <h1 style={{ color: '#002FA7', borderBottom: '2px solid #f0f2f5', paddingBottom: '16px', margin: '0 0 24px 0' }}>
        一键去重工具
      </h1>
      
      {/* 使用 iframe 来嵌入您的 HTML 工具页面 */}
      <iframe 
        src="/一键去重.html" 
        title="一键去重工具"
        style={{
          width: '100%',
          height: '100%',
          border: 'none'
        }}
      />
    </div>
  );
}