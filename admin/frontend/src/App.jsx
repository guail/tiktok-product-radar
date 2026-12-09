// src/App.jsx
import { useState } from 'react';
import { useAuth } from './auth/useAuth'; 
import Pool from './pages/Pool';
import ProductForm from './components/ProductForm';
import Sidebar from './components/Sidebar';
import LoginPage from './pages/LoginPage';
import BatchImportPage from './pages/BatchImportPage';
import SamplePool from './pages/SamplePool';
import SampleImportPage from './pages/SampleImportPage';
import ToolPage from './pages/ToolPage';
import HolidayReminder from './pages/HolidayReminder';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage'; // 确保您之前的页面也被导入

// 导入我们为动态系统创建的新组件
import GenericIframePage from './pages/GenericIframePage';
import ManagePages from './pages/ManagePages';

function App() {
  const { user, logout, token } = useAuth();
  
  // [核心改造] 状态从简单字符串 'pool' 变为一个描述页面的对象
  const [activePage, setActivePage] = useState({ type: 'static', id: 'pool' });

  // [功能恢复] 补全复制Token的函数逻辑
  const copyTokenToClipboard = async () => {
    if (token) {
      try {
        await navigator.clipboard.writeText(token);
        alert('Token 已成功复制到剪贴板！');
      } catch (err) {
        console.error('复制失败: ', err);
        alert('复制失败，请手动复制或检查浏览器权限。');
      }
    } else {
      alert('无法获取Token，请重新登录。');
    }
  };

  if (!user) {
    return <LoginPage />;
  }

  // [核心改造] 新增一个函数，根据 activePage 的内容来决定渲染哪个组件
  const renderPage = () => {
    const { type, id, url, name } = activePage;

    // 如果是自定义页面，统一使用通用组件渲染
    if (type === 'custom') {
      return <GenericIframePage url={url} title={name} />;
    }

    // 如果是固定页面，则根据 id 渲染
    switch (id) {
      case 'pool': return <Pool />;
      case 'samples': return <SamplePool />;
      case 'tool': return <ToolPage />;
      case 'holidays': return <HolidayReminder />;
      case 'dashboard': return <DashboardPage />; // 这是您之前添加的 "上传视频" 页面
      
      // 管理员固定页面
      case 'upload': 
        if (user.role === 'admin') return <ProductForm onSuccess={() => setActivePage({ type: 'static', id: 'pool' })} />;
        break;
      case 'import': 
        if (user.role === 'admin') return <BatchImportPage />;
        break;
      case 'import_samples': 
        if (user.role === 'admin') return <SampleImportPage />;
        break;
      case 'register': 
        if (user.role === 'admin') return <RegisterPage />;
        break;
      case 'manage_pages': // 新增：管理自定义页面的入口
        if (user.role === 'admin') return <ManagePages />;
        break;
        
      default: return <Pool />; // 如果没有匹配项，默认显示商品池
    }
  };

  return (
    <div style={{ display: 'flex', background: '#f7f7f7', minHeight: '100vh' }}>
      {/* 将新的 setActivePage 函数传递给 Sidebar */}
      <Sidebar userRole={user.role} onChange={setActivePage} />
      
      <main style={{ flex: 1, padding: 20 }}>
        <div style={{ textAlign: 'right', marginBottom: '16px' }}>
          <span>欢迎, <strong>{user.username}</strong> ({user.role})</span>
          
          <button 
            onClick={copyTokenToClipboard}
            style={{ marginLeft: '16px', cursor: 'pointer' }}
            title="点击复制，用于设置浏览器插件"
          >
            复制Token(用于插件)
          </button>
          
          <button onClick={logout} style={{ marginLeft: '16px' }}>登出</button>
        </div>
        
        {/* 直接调用渲染函数来显示页面 */}
        {renderPage()}

      </main>
    </div>
  );
}

export default App;