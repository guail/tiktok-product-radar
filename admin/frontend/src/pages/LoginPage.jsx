// src/pages/LoginPage.jsx
import React, { useState } from 'react';
import { useAuth } from '../auth/useAuth';

export default function LoginPage() {
  // --- vvv 这是我们新增的“终极检测日志” vvv ---
  console.log('%c--- 正在渲染 LoginPage 组件 ---', 'color: purple; font-size: 16px; font-weight: bold;');
  // --- ^^^ ---

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login(username, password);
    } catch (err) {
      setError('用户名或密码错误！');
    }
  };

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '100vh',
      background: '#f0f2f5'
    }}>
      <form onSubmit={handleSubmit} style={{
        padding: '40px',
        background: 'white',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        width: '360px'
      }}>
        <h2 style={{
          textAlign: 'center',
          color: '#002FA7',
          marginBottom: '24px'
        }}>
          系统登录V2高达
        </h2>
        <div style={{ marginBottom: '16px' }}>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="用户名"
            required
            style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #d9d9d9', boxSizing: 'border-box' }}
          />
        </div>
        <div style={{ marginBottom: '24px' }}>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="密码"
            required
            style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #d9d9d9', boxSizing: 'border-box' }}
          />
        </div>
        {error && <p style={{ color: 'red', textAlign: 'center' }}>{error}</p>}
        <button type="submit" style={{
          width: '100%',
          padding: '12px',
          border: 'none',
          borderRadius: '6px',
          color: 'white',
          fontWeight: 'bold',
          cursor: 'pointer',
          fontSize: '16px',
          background: 'linear-gradient(45deg, #002FA7, #6A82FB)',
        }}>
          登 录
        </button>
      </form>
    </div>
  );
}