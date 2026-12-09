// src/components/Layout.jsx

import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';

// 基础样式
const styles = {
  layout: {
    display: 'flex',
    height: '100vh',
    background: '#f0f2f5',
  },
  sidebar: {
    width: '200px',
    background: '#001529',
    color: 'white',
    padding: '20px 0',
  },
  navLink: {
    display: 'block',
    padding: '12px 20px',
    color: 'rgba(255, 255, 255, 0.65)',
    textDecoration: 'none',
    fontSize: '16px',
  },
  activeNavLink: {
    color: '#fff',
    backgroundColor: '#1890ff',
  },
  content: {
    flex: 1,
    overflowY: 'auto', // 如果内容超长，可以滚动
    padding: '20px', // 为内容区增加一些内边距
  },
};

function Layout() {
  return (
    <div style={styles.layout}>
      <nav style={styles.sidebar}>
        <NavLink
          to="/"
          style={({ isActive }) =>
            isActive ? { ...styles.navLink, ...styles.activeNavLink } : styles.navLink
          }
        >
          商品池
        </NavLink>
        <NavLink
          to="/deduplication"
          style={({ isActive }) =>
            isActive ? { ...styles.navLink, ...styles.activeNavLink } : styles.navLink
          }
        >
          一键去重
        </NavLink>
      </nav>
      <main style={styles.content}>
        <Outlet /> 
      </main>
    </div>
  );
}

export default Layout;