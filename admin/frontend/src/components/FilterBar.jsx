// src/components/FilterBar.jsx
import React from 'react';

// [修改] 新增 filters 和 onFilterChange props，移除旧的props
export default function FilterBar({
  searchTerm, setSearchTerm, category, setCategory, shopList, onSearch,
  filters, onFilterChange, // <--- 新增
  onRefreshImages, isRefreshing, onBatchUpdate, isUpdatingSamples, user
}) {
  return (
    <div style={{ marginBottom: '24px', display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
      {/* --- 搜索和店铺部分不变 --- */}
      <input
        type="text"
        placeholder="按名称或PID模糊搜索..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && onSearch()}
        style={{ padding: '10px', borderRadius: '6px', border: '1px solid #d9d9d9', flex: 1, fontSize: '14px' }}
      />
      <select
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        style={{ padding: '10px', borderRadius: '6px', border: '1px solid #d9d9d9', minWidth: '180px', fontSize: '14px' }}
      >
        <option value="">所有店铺</option>
        {shopList.map(shop => <option key={shop} value={shop}>{shop}</option>)}
      </select>
      <button onClick={onSearch} style={{ padding: '10px 20px', border: 'none', borderRadius: '6px', color: 'white', fontWeight: 'bold', cursor: 'pointer', background: 'linear-gradient(45deg, #002FA7, #6A82FB)', fontSize: '14px' }}>
        搜索 / 筛选
      </button>

      {/* --- [新增] 筛选勾选区域 --- */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '15px', borderLeft: '1px solid #ddd', paddingLeft: '15px' }}>
        <label style={{ cursor: 'pointer', fontWeight: 'bold' }}>
          <input 
            type="checkbox"
            checked={filters.showSamples}
            onChange={() => onFilterChange('showSamples')}
            style={{ marginRight: '5px' }}
          />
          仅看样品/禁售
        </label>
        <label style={{ cursor: 'pointer', fontWeight: 'bold' }}>
          <input 
            type="checkbox"
            checked={filters.showFilmed}
            onChange={() => onFilterChange('showFilmed')}
            style={{ marginRight: '5px' }}
          />
          仅看已拍摄
        </label>
      </div>
      
      {/* --- 其他按钮部分不变 --- */}
      <button onClick={onRefreshImages} disabled={isRefreshing} style={{ padding: '10px 20px', border: '1px solid #002FA7', borderRadius: '6px', color: '#002FA7', fontWeight: 'bold', cursor: 'pointer', background: 'white', fontSize: '14px' }}>
        {isRefreshing ? "正在刷新..." : "刷新本地图片"}
      </button>
      {user && user.role === 'admin' && (
        <button onClick={onBatchUpdate} disabled={isUpdatingSamples} style={{ padding: '10px 20px', border: '1px solid #ff4d4f', borderRadius: '6px', color: 'white', fontWeight: 'bold', cursor: 'pointer', background: '#ff7875', fontSize: '14px', opacity: isUpdatingSamples ? 0.6 : 1 }}>
          {isUpdatingSamples ? "正在处理..." : "一键处理样品"}
        </button>
      )}
    </div>
  );
}