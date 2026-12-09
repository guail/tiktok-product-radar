// src/components/Sidebar.jsx
import React, { useState, useEffect } from 'react';
// 导入我们新创建的API函数
import { getCustomPages } from './api';

export default function Sidebar({ userRole, onChange }) {
  const [customPages, setCustomPages] = useState([]);

  // 使用useEffect在组件首次加载时从后端获取自定义页面数据
  useEffect(() => {
    const fetchPages = async () => {
      try {
        const res = await getCustomPages();
        setCustomPages(res.data);
      } catch (error) {
        console.error("加载自定义侧边栏页面失败:", error);
        // 这里可以添加一些错误提示
      }
    };

    fetchPages();
  }, []);

  const buttonStyle = {
    display: 'block',
    width: '100%',
    padding: '12px 20px',
    border: 'none',
    background: 'transparent',
    color: 'white',
    textAlign: 'left',
    cursor: 'pointer',
    fontSize: '16px'
  };

  return (
    <div style={{ width: 160, padding: 20, height: '100vh', background: '#001529' }}>
      <h3>菜单</h3>
      
      {/* 固定页面的按钮：onClick现在传递一个对象 */}
      <button style={buttonStyle} onClick={() => onChange({ type: 'static', id: 'pool' })}>商品池</button>
      <button style={buttonStyle} onClick={() => onChange({ type: 'static', id: 'samples' })}>样品库</button>
      <button style={buttonStyle} onClick={() => onChange({ type: 'static', id: 'tool' })}>一键去重</button>
      <button style={buttonStyle} onClick={() => onChange({ type: 'static', id: 'holidays' })}>节日提醒</button>
      <button style={buttonStyle} onClick={() => onChange({ type: 'static', id: 'dashboard' })}>上传视频</button>

      {/* 动态渲染从后端获取的自定义页面按钮 */}
      {customPages.map(page => (
        <button 
          key={page.id} 
          style={buttonStyle}
          onClick={() => onChange({ type: 'custom', id: page.id, url: page.url, name: page.name })}
        >
          {page.name}
        </button>
      ))}
      
      {/* 只有 admin 角色才能看到的功能 */}
      {userRole === 'admin' && (
        <>
          <hr style={{borderColor: '#444', margin: '10px 0'}}/>
          <button style={buttonStyle} onClick={() => onChange({ type: 'static', id: 'upload' })}>上传商品</button>
          <button style={buttonStyle} onClick={() => onChange({ type: 'static', id: 'import' })}>导入商品</button>
          <button style={buttonStyle} onClick={() => onChange({ type: 'static', id: 'import_samples' })}>导入样品</button>
          <button style={buttonStyle} onClick={() => onChange({ type: 'static', id: 'register' })}>用户管理</button> 
          
          {/* 新增：管理自定义页面的入口 */}
          <button style={buttonStyle} onClick={() => onChange({ type: 'static', id: 'manage_pages' })}>管理自定义页面</button>
        </>
      )}
    </div>
  );
}