// src/pages/ManagePages.jsx
import React, { useState, useEffect } from 'react';
import { getCustomPages, createCustomPage, deleteCustomPage } from '../components/api';

export default function ManagePages() {
  const [pages, setPages] = useState([]);
  const [newName, setNewName] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const fetchPages = async () => {
    try {
      const res = await getCustomPages();
      setPages(res.data);
    } catch (error) {
      alert('获取自定义页面列表失败！');
    }
  };

  useEffect(() => {
    fetchPages();
  }, []);

  const handleAddPage = async (e) => {
    e.preventDefault();
    if (!newName || !newUrl) {
      alert('页面名称和URL都不能为空！');
      return;
    }
    setIsLoading(true);
    try {
      await createCustomPage({ name: newName, url: newUrl });
      setNewName('');
      setNewUrl('');
      await fetchPages(); // 重新获取列表
    } catch (error) {
      alert('添加失败：' + (error.response?.data?.detail || error.message));
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeletePage = async (pageId) => {
    if (window.confirm('您确定要删除这个自定义页面吗？')) {
      try {
        await deleteCustomPage(pageId);
        await fetchPages(); // 重新获取列表
      } catch (error) {
        alert('删除失败！');
      }
    }
  };

  return (
    <div style={{ background: 'white', padding: '24px', borderRadius: '8px' }}>
      <h1>管理自定义侧边栏页面</h1>

      <div style={{ marginBottom: '30px', paddingBottom: '20px', borderBottom: '1px solid #eee' }}>
        <h3>添加新页面</h3>
        <form onSubmit={handleAddPage}>
          <input type="text" value={newName} onChange={e => setNewName(e.target.value)} placeholder="页面名称 (例如: 飞书文档)" style={{padding: 8, marginRight: 10}} />
          <input type="url" value={newUrl} onChange={e => setNewUrl(e.target.value)} placeholder="要嵌入的完整网址" style={{padding: 8, marginRight: 10, width: 300}}/>
          <button type="submit" disabled={isLoading}>{isLoading ? '添加中...' : '确认添加'}</button>
        </form>
      </div>

      <h3>已有自定义页面列表</h3>
      <ul style={{listStyle: 'none', padding: 0}}>
        {pages.map(page => (
          <li key={page.id} style={{display: 'flex', justifyContent: 'space-between', padding: '10px', borderBottom: '1px solid #f0f0f0'}}>
            <span><strong>{page.name}</strong> ({page.url})</span>
            <button onClick={() => handleDeletePage(page.id)} style={{background: 'red', color: 'white'}}>删除</button>
          </li>
        ))}
      </ul>
    </div>
  );
}