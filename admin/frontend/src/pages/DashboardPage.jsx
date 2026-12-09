// src/pages/DashboardPage.jsx

import React from 'react';

function DashboardPage() {
  // 这是您要嵌入的新页面的地址
  const externalUrl = "http://127.0.0.1:80";

  const iframeStyle = {
    width: '100%',
    height: 'calc(100vh - 40px)', // 高度计算以适应父容器，避免出现双滚动条
    border: 'none',
    borderRadius: '8px',
  };

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <iframe 
        src={externalUrl} 
        style={iframeStyle} 
        title="上传视频"
      >
      </iframe>
    </div>
  );
}

export default DashboardPage;