// src/components/ProductTable.jsx (已修正样式和宽度)

import React from 'react';
import { BACKEND_URL } from '../api'; 

export default function ProductTable({
  products,
  onEdit,
  onDelete,
  onImageClick,
  onScrape,
}) {
  const tableHeaderStyle = {
    padding: '8px',
    border: '1px solid #ddd',
    textAlign: 'left',
    backgroundColor: '#f2f2f2',
    position: 'sticky',
    top: 0,
    zIndex: 1,
  };

  return (
    <>
      <div style={{ maxHeight: 'calc(100vh - 200px)', overflowY: 'auto' }}>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '14px',
          }}
        >
          <thead>
            <tr>
              <th style={tableHeaderStyle}>PID</th>
              {/* vvv 这里是修正后的代码 vvv */}
              <th style={{ ...tableHeaderStyle, maxWidth: '200px' }}>名称</th>
              <th style={tableHeaderStyle}>图片</th>
              <th style={{ ...tableHeaderStyle, width: '60px' }}>价格</th>
              <th style={tableHeaderStyle}>店铺名称</th>
              <th style={{ ...tableHeaderStyle, width: '60px' }}>销量</th>
              <th style={{ ...tableHeaderStyle, width: '70px' }}>佣金率</th>
              <th style={{ ...tableHeaderStyle, width: '80px' }}>免费样品</th>
              <th style={{ ...tableHeaderStyle, width: '120px' }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.pid}>
                <td style={{ padding: '8px', border: '1px solid #ddd' }}>
                  {product.pid}
                </td>
                <td 
                  style={{ 
                    padding: '8px', 
                    border: '1px solid #ddd',
                    maxWidth: '200px',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}
                  title={product.name}
                >
                  {product.name}
                </td>
                <td style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'center' }}>
                  {product.local_image_path ? (
                    <img
                      src={`${BACKEND_URL}${product.local_image_path}`}
                      alt={product.name}
                      style={{ width: '80px', height: '80px', objectFit: 'cover', cursor: 'pointer' }}
                      onClick={() => onImageClick(product.image)}
                    />
                  ) : (
                    <img
                      src={product.image}
                      alt={product.name}
                      style={{ width: '80px', height: '80px', objectFit: 'cover', cursor: 'pointer' }}
                      onClick={() => onImageClick(product.image)}
                    />
                  )}
                </td>
                <td style={{ padding: '8px', border: '1px solid #ddd' }}>
                  {product.price}
                </td>
                {/* vvv 这里是修正后的代码 vvv */}
                <td style={{ padding: '8px', border: '1px solid #ddd' }}>
                  {product.shop_name}
                </td>
                <td style={{ padding: '8px', border: '1px solid #ddd' }}>
                  {product.sales}
                </td>
                <td style={{ padding: '8px', border: '1px solid #ddd' }}>
                  {product.commission_rate}
                </td>
                <td style={{ padding: '8px', border: '1px solid #ddd' }}>
                  {product.free_sample ? '是' : '否'}
                </td>
                <td style={{ padding: '8px', border: '1px solid #ddd' }}>
                  <button onClick={() => onEdit(product)}>编辑</button>
                  <button
                    onClick={() => onDelete(product.id)}
                    style={{ marginLeft: '5px' }}
                  >
                    删除
                  </button>
                   <button onClick={() => onScrape(product.pid)} style={{ marginTop: '5px' }}>
                     抓取
                   </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}