// src/pages/GenericIframePage.jsx
import React from 'react';

// 这是一个通用的组件，它接收一个url并显示它
export default function GenericIframePage({ url, title }) {
  const iframeStyle = {
    width: '100%',
    height: 'calc(100vh - 40px)',
    border: 'none',
    borderRadius: '8px',
  };
  return (
    <div style={{ width: '100%', height: '100%' }}>
      <iframe src={url} style={iframeStyle} title={title}></iframe>
    </div>
  );
}