// src/components/ProductForm.jsx
import React, { useState, useEffect } from 'react';
import { addProduct, updateProductByPid } from '../api';
import axios from 'axios';

const IMGBB_API_KEY = 'cf3eedb6a9e6a76c3a08cca0fe4a19fa';

export default function ProductForm({ onSuccess, initialData }) {
  const [form, setForm] = useState({
    pid: '', name: '', price: 0, shop_name: '', sales: 0,
    commission_rate: '', free_sample: false, description: '', image: ''
  });

  const [imageFile, setImageFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  
  useEffect(() => {
    if (initialData) {
      setForm(initialData);
    }
  }, [initialData]);

  const isEditMode = !!initialData;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prevForm => ({ ...prevForm, [name]: type === 'checkbox' ? checked : value }));
  };

  // [新增] 为单选按钮创建一个专门的处理器
  const handleRadioChange = (e) => {
    const { name, value } = e.target;
    // 将字符串 "true" 或 "false" 转换回布尔值
    setForm(prevForm => ({ ...prevForm, [name]: value === 'true' }));
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setImageFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsUploading(true);

    try {
      let imageUrl = form.image || '';

      if (imageFile) {
        const imageFormData = new FormData();
        imageFormData.append('image', imageFile);
        const imgbbResponse = await axios.post(
          `https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`,
          imageFormData
        );
        if (!imgbbResponse.data.success) {
          throw new Error(`图片上传失败: ${imgbbResponse.data.error.message}`);
        }
        imageUrl = imgbbResponse.data.data.url;
      } else if (!isEditMode && !form.image) {
          alert('请为新商品提供一张图片！');
          setIsUploading(false);
          return;
      }

      const finalPayload = {
        ...form,
        image: imageUrl,
        price: parseFloat(form.price) || 0,
        sales: parseInt(form.sales, 10) || 0,
      };

      if (isEditMode) {
        await updateProductByPid(initialData.pid, finalPayload);
        alert('商品更新成功！');
      } else {
        await addProduct(finalPayload);
        alert('商品上传成功！');
      }
      
      onSuccess();
    } catch (err) {
      const errorDetail = err.response?.data?.detail
        ? JSON.stringify(err.response.data.detail)
        : err.message;
      alert(`发生错误: ${errorDetail}`);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div style={{ background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', minWidth: '800px' }}>
      <h2 style={{ color: '#002FA7', margin: '0 0 24px 0' }}>
        {isEditMode ? '编辑商品' : '上传新商品'}
      </h2>
      <form onSubmit={handleSubmit} style={{
        maxWidth: 700,
        display: 'grid',
        gridTemplateColumns: '150px 1fr',
        gap: '15px',
        alignItems: 'center'
      }}>
        <label htmlFor="pid">商品 PID</label>
        <input id="pid" name="pid" value={form.pid} onChange={handleChange} required />
        <label htmlFor="name">商品名称</label>
        <input id="name" name="name" value={form.name} onChange={handleChange} required />
        
        {form.image && (
          <>
            <label>当前图片</label>
            <img src={form.image} alt="当前商品图片" style={{width: '80px', height: '80px', objectFit: 'cover', borderRadius: '4px'}} />
          </>
        )}
        
        <label htmlFor="image">{isEditMode ? "上传新图片(可选)" : "商品图片"}</label>
        <input id="image" type="file" accept="image/*" onChange={handleFileChange} required={!isEditMode} />
        
        <label htmlFor="price">价格</label>
        <input id="price" name="price" value={form.price} type="number" step="0.01" onChange={handleChange} required />
        <label htmlFor="shop_name">店铺名称</label>
        <input id="shop_name" name="shop_name" value={form.shop_name} onChange={handleChange} required />
        <label htmlFor="sales">销量</label>
        <input id="sales" name="sales" value={form.sales} type="number" onChange={handleChange} />
        <label htmlFor="commission_rate">佣金比例</label>
        <input id="commission_rate" name="commission_rate" placeholder="例如: 10% +2%" onChange={handleChange} />
        
        {/* ========================[核心修改区域]======================== */}
        <label>是否拍摄</label>
        <div style={{ justifySelf: 'start', display: 'flex', gap: '20px' }}>
          <label style={{cursor: 'pointer'}}>
            <input 
              type="radio" 
              name="free_sample" 
              value="true"
              checked={form.free_sample === true} 
              onChange={handleRadioChange} 
            />
            是
          </label>
          <label style={{cursor: 'pointer'}}>
            <input 
              type="radio" 
              name="free_sample"
              value="false"
              checked={form.free_sample === false} 
              onChange={handleRadioChange} 
            />
            否
          </label>
        </div>
        {/* ============================================================= */}

        <label htmlFor="description">描述</label>
        <textarea id="description" name="description" value={form.description} onChange={handleChange} />
        <div style={{ gridColumn: '1 / -1', textAlign: 'center', marginTop: '20px' }}>

          <button type="submit" disabled={isUploading} style={{
            padding: '10px 20px',
            border: 'none',
            borderRadius: '6px',
            color: 'white',
            fontWeight: 'bold',
            cursor: 'pointer',
            background: 'linear-gradient(45deg, #002FA7, #6A82FB)',
            fontSize: '14px',
          }}>
            {isUploading ? '处理中...' : (isEditMode ? '保存更改' : '上传商品')}
          </button>
        </div>
      </form>
    </div>
  );
}