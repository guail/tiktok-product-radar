// src/pages/RegisterPage.jsx
import React, { useState } from 'react';
import { registerUser } from '../api';

export default function RegisterPage() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('staff'); // 默认角色为 staff
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        if (!username || !password) {
            setError('用户名和密码不能为空！');
            return;
        }
        try {
            const payload = { username, password, role };
            const res = await registerUser(payload);
            setSuccess(`成功创建用户: ${res.data.username} (角色: ${res.data.role})`);
            // 清空表单
            setUsername('');
            setPassword('');
        } catch (err) {
            setError(err.response?.data?.detail || '创建用户失败，请重试。');
        }
    };

    return (
        <div style={{ background: 'white', padding: '24px', borderRadius: '8px', maxWidth: '500px', margin: 'auto' }}>
            <h1 style={{ color: '#002FA7', borderBottom: '2px solid #f0f2f5', paddingBottom: '16px' }}>
                创建新用户
            </h1>
            <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '16px' }}>
                    <label>用户名:</label>
                    <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                        style={{ width: '100%', padding: '10px', marginTop: '5px' }}
                    />
                </div>
                <div style={{ marginBottom: '16px' }}>
                    <label>密码:</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        style={{ width: '100%', padding: '10px', marginTop: '5px' }}
                    />
                </div>
                <div style={{ marginBottom: '24px' }}>
                    <label>角色:</label>
                    <select value={role} onChange={(e) => setRole(e.target.value)} style={{ width: '100%', padding: '10px', marginTop: '5px' }}>
                        <option value="staff">员工 (Staff)</option>
                        <option value="admin">管理员 (Admin)</option>
                    </select>
                </div>

                {error && <p style={{ color: 'red', textAlign: 'center' }}>{error}</p>}
                {success && <p style={{ color: 'green', textAlign: 'center' }}>{success}</p>}
                
                <button type="submit" style={{ width: '100%', padding: '12px', background: '#002FA7', color: 'white', border: 'none', borderRadius: '6px', fontSize: '16px' }}>
                    注 册
                </button>
            </form>
        </div>
    );
}