// src/pages/SamplePool.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { getSamples } from '../api';
import { useAuth } from '../auth/useAuth';

// 帮助函数，用于生成页码
const getPaginationRange = (currentPage, totalPages) => {
  const siblingCount = 1;
  const totalPageNumbers = siblingCount + 5;
  if (totalPageNumbers >= totalPages) {
    if (totalPages === 0) return [];
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const leftSiblingIndex = Math.max(currentPage - siblingCount, 1);
  const rightSiblingIndex = Math.min(currentPage + siblingCount, totalPages);
  const shouldShowLeftDots = leftSiblingIndex > 2;
  const shouldShowRightDots = rightSiblingIndex < totalPages - 1;
  const firstPageIndex = 1;
  const lastPageIndex = totalPages;
  if (!shouldShowLeftDots && shouldShowRightDots) {
    let leftItemCount = 3 + 2 * siblingCount;
    let leftRange = Array.from({ length: leftItemCount }, (_, i) => i + 1);
    return [...leftRange, '...', totalPages];
  }
  if (shouldShowLeftDots && !shouldShowRightDots) {
    let rightItemCount = 3 + 2 * siblingCount;
    let rightRange = Array.from({ length: rightItemCount }, (_, i) => totalPages - rightItemCount + i + 1);
    return [firstPageIndex, '...', ...rightRange];
  }
  if (shouldShowLeftDots && shouldShowRightDots) {
    let middleRange = Array.from({ length: rightSiblingIndex - leftSiblingIndex + 1 }, (_, i) => leftSiblingIndex + i);
    return [firstPageIndex, '...', ...middleRange, '...', lastPageIndex];
  }
  return [];
};

function SamplePool() {
  const { user } = useAuth(); // 获取用户信息，以备将来权限控制
  const [samples, setSamples] = useState([]);
  const [totalSamples, setTotalSamples] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const samplesPerPage = 10;

  const fetchSamples = useCallback(async () => {
    try {
      const params = { page: currentPage, limit: samplesPerPage };
      const res = await getSamples(params);
      setSamples(res.data.samples);
      setTotalSamples(res.data.total);
    } catch (error) {
      console.error("获取样品列表失败:", error);
    }
  }, [currentPage]);

  useEffect(() => {
    fetchSamples();
  }, [fetchSamples]);

  const totalPages = Math.ceil(totalSamples / samplesPerPage);
  const paginationRange = totalPages > 1 ? getPaginationRange(currentPage, totalPages) : [];

  return (
    <div style={{ background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
      <h1 style={{ color: '#002FA7', borderBottom: '2px solid #f0f2f5', paddingBottom: '16px', margin: '0 0 24px 0' }}>
        样品库 (Sample Library)
      </h1>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
          <thead>
            <tr style={{ border: 'none' }}>
              {/* vvv 这里是修正后的表头样式 vvv */}
              <th style={{ padding: '12px', textAlign: 'left', color: 'white', background: '#002FA7' }}>日期</th>
              <th style={{ padding: '12px', textAlign: 'left', color: 'white', background: '#002FA7' }}>PID</th>
              <th style={{ padding: '12px', textAlign: 'left', color: 'white', background: '#002FA7' }}>负责人</th>
              <th style={{ padding: '12px', textAlign: 'left', color: 'white', background: '#002FA7' }}>地址</th>
              <th style={{ padding: '12px', textAlign: 'left', color: 'white', background: '#002FA7' }}>收件人</th>
              <th style={{ padding: '12px', textAlign: 'left', color: 'white', background: '#002FA7' }}>电话</th>
              <th style={{ padding: '12px', textAlign: 'left', color: 'white', background: '#002FA7' }}>图片</th>
              <th style={{ padding: '12px', textAlign: 'left', color: 'white', background: '#002FA7' }}>寄出状态</th>
              <th style={{ padding: '12px', textAlign: 'left', color: 'white', background: '#002FA7' }}>核实签收</th>
            </tr>
          </thead>
          <tbody>
            {samples.map((sample) => (
              <tr key={sample.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                <td style={{ padding: '12px', wordBreak: 'break-all' }}>{sample.import_date}</td>
                <td style={{ padding: '12px', wordBreak: 'break-all' }}>{sample.pid}</td>
                <td style={{ padding: '12px' }}>{sample.person_in_charge}</td>
                <td style={{ padding: '12px' }}>{sample.address}</td>
                <td style={{ padding: '12px' }}>{sample.recipient}</td>
                <td style={{ padding: '12px' }}>{sample.phone}</td>
                <td style={{ padding: '12px' }}>
                  <img src={sample.image} alt={sample.pid} style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '4px' }}/>
                </td>
                <td style={{ padding: '12px' }}>{sample.shipping_status}</td>
                <td style={{ padding: '12px' }}>{sample.receipt_verified}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {/* vvv 这里是为你添加的完整分页组件 vvv */}
      <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
        <button onClick={() => setCurrentPage(1)} disabled={currentPage === 1}>首页</button>
        <button onClick={() => setCurrentPage(p => Math.max(p - 1, 1))} disabled={currentPage === 1}>上一页</button>
        {paginationRange.map((pageNumber, index) => {
          const isCurrent = pageNumber === currentPage;
          if (pageNumber === '...') {
            return <span key={index} style={{ padding: '0 8px', userSelect: 'none' }}>...</span>;
          }
          return (
            <button
              key={index}
              onClick={() => setCurrentPage(pageNumber)}
              style={{
                fontWeight: isCurrent ? 'bold' : 'normal',
                background: isCurrent ? '#e6f7ff' : 'white',
                borderColor: isCurrent ? '#1890ff' : '#d9d9d9',
                color: isCurrent ? '#1890ff' : 'black',
              }}
            >
              {pageNumber}
            </button>
          );
        })}
        <button onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))} disabled={currentPage >= totalPages || totalSamples === 0}>下一页</button>
        <button onClick={() => setCurrentPage(totalPages)} disabled={currentPage >= totalPages || totalSamples === 0}>末页</button>
      </div>
      <div style={{ textAlign: 'center', marginTop: '10px', color: '#888' }}>
        <span>第 {currentPage} 页 / 共 {totalPages > 0 ? totalPages : 1} 页 (总计 {totalSamples} 条)</span>
      </div>
    </div>
  );
}

export default SamplePool;