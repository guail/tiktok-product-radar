// src/pages/HolidayReminder.jsx
import React from 'react';

export default function HolidayReminder() {
  return (
    <div style={{ 
      background: 'white', 
      padding: '24px', 
      borderRadius: '8px', 
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      height: 'calc(100vh - 120px)' // 计算高度以适应屏幕
    }}>
      
      {/* 使用 iframe 来嵌入您的 HTML 工具页面 */}
      <iframe 
        src="/节日提醒.html" 
        title="节日提醒工具"
        style={{
          width: '100%',
          height: '100%',
          border: 'none'
        }}
      />
    </div>
  );
}