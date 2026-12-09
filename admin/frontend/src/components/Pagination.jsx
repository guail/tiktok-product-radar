// src/components/Pagination.jsx
import React, { useState } from 'react';

// 将分页范围计算的帮助函数也移到这里，因为它只与分页有关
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

export default function Pagination({ currentPage, totalPages, totalProducts, onPageChange }) {
  const [jumpToPage, setJumpToPage] = useState('');
  const paginationRange = totalPages > 1 ? getPaginationRange(currentPage, totalPages) : [];

  const handleJumpToPage = () => {
    const pageNum = parseInt(jumpToPage, 10);
    if (pageNum >= 1 && pageNum <= totalPages) {
      onPageChange(pageNum);
    } else {
      alert(`请输入一个介于 1 和 ${totalPages} 之间的有效页码。`);
    }
    setJumpToPage('');
  };

  return (
    <>
      <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
        <button onClick={() => onPageChange(1)} disabled={currentPage === 1}>首页</button>
        <button onClick={() => onPageChange(p => Math.max(p - 1, 1))} disabled={currentPage === 1}>上一页</button>
        {paginationRange.map((pageNumber, index) => {
          const isCurrent = pageNumber === currentPage;
          if (pageNumber === '...') {
            return <span key={index} style={{ padding: '0 8px', userSelect: 'none' }}>...</span>;
          }
          return (
            <button
              key={index}
              onClick={() => onPageChange(pageNumber)}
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
        <button onClick={() => onPageChange(p => Math.min(p + 1, totalPages))} disabled={currentPage >= totalPages || totalProducts === 0}>下一页</button>
        <button onClick={() => onPageChange(totalPages)} disabled={currentPage >= totalPages || totalProducts === 0}>末页</button>
        
        <div style={{ marginLeft: '10px', display: 'flex', alignItems: 'center', gap: '5px' }}>
          <input 
            type="number"
            value={jumpToPage}
            onChange={(e) => setJumpToPage(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleJumpToPage()}
            style={{ width: '60px', padding: '5px', textAlign: 'center' }}
            placeholder="页码"
          />
          <button onClick={handleJumpToPage}>跳转</button>
        </div>
      </div>
      <div style={{ textAlign: 'center', marginTop: '10px', color: '#888' }}>
        <span>第 {currentPage} 页 / 共 {totalPages > 0 ? totalPages : 1} 页 (总计 {totalProducts} 条)</span>
      </div>
    </>
  );
}