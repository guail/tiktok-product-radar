// src/pages/Pool.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { getProducts, deleteProduct, getShops, refreshImages, batchUpdateSamples } from '../components/api';
import { useAuth } from '../auth/useAuth';
import ProductForm from '../components/ProductForm';
import FilterBar from '../components/FilterBar';
import ProductTable from '../components/ProductTable';
import Pagination from '../components/Pagination';

function Pool() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('');
  const [shopList, setShopList] = useState([]);
  
  // Modals States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState('');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  
  // Action States
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  // [移除] const [showOnlySpecial, setShowOnlySpecial] = useState(false);
  const [isUpdatingSamples, setIsUpdatingSamples] = useState(false);

  // [新增] 使用一个对象来管理所有筛选条件
  const [filters, setFilters] = useState({
    showSamples: false, // 对应 "仅看样品/禁售"
    showFilmed: false,  // 对应 "仅看已拍摄"
  });

  const productsPerPage = 10;
  const backendUrl = "";

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = {
        page: currentPage,
        limit: productsPerPage,
        q: searchTerm || undefined,
        category: category || undefined,
        // [修改] 根据 filters 对象来传递参数
        is_sample: filters.showSamples ? true : undefined,
        is_filmed: filters.showFilmed ? true : undefined,
      };
      const res = await getProducts(params);
      setProducts(res.data.products);
      setTotalProducts(res.data.total);
    } catch (err) {
      setError("无法加载商品数据，请检查网络或联系管理员。");
      console.error("获取商品列表失败:", err);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, searchTerm, category, filters]); // [修改] 依赖项改为 filters

  useEffect(() => {
    const loadShops = async () => {
      try {
        const res = await getShops();
        setShopList(res.data);
      } catch (error) {
        console.error("获取店铺列表失败:", error);
      }
    };
    loadShops();
  }, []); 

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleDelete = async (productId) => {
    if (window.confirm('你确定要删除这个商品吗?')) {
      try {
        await deleteProduct(productId);
        alert('删除成功!');
        if (products.length === 1 && currentPage > 1) {
          setCurrentPage(currentPage - 1);
        } else {
          fetchProducts();
        }
      } catch (error) {
        alert('删除失败，请稍后再试。');
      }
    }
  };

  const handleRefreshImages = async () => {
    setIsRefreshing(true);
    try {
      const res = await refreshImages();
      alert(res.data.message);
      fetchProducts();
    } catch (error) {
      alert("刷新图片失败！");
    } finally {
      setIsRefreshing(false);
    }
  };
  
  // [移除] handleToggleSpecialFilter 函数

  // [新增] 处理筛选框变化的通用函数
  const handleFilterChange = (filterName) => {
    setFilters(prevFilters => ({
      ...prevFilters,
      [filterName]: !prevFilters[filterName]
    }));
    setCurrentPage(1); // 改变筛选时，重置到第一页
  };
 
  const handleBatchUpdate = async () => {
    if (window.confirm('您确定要将所有名称带“样品”的商品，统一修改为“地区禁售”并更换图片吗？\n\n这是一个不可逆的操作！')) {
      setIsUpdatingSamples(true);
      try {
        const res = await batchUpdateSamples();
        alert(res.data.message);
        fetchProducts();
      } catch (error) {
        alert('操作失败，请查看后台日志或联系管理员。');
        console.error("批量更新失败:", error);
      } finally {
        setIsUpdatingSamples(false);
      }
    }
  };

  const handleImageClick = (imageUrl) => {
    setSelectedImage(imageUrl);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedImage('');
  };

  const handleSearch = () => {
    setCurrentPage(1);
    // fetchProducts() will be called automatically by the useEffect hook
  };
  
  const handleOpenEditModal = (product) => {
    setEditingProduct(product);
    setIsEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    setEditingProduct(null);
    fetchProducts();
  };
  
  const totalPages = Math.ceil(totalProducts / productsPerPage);

  return (
    <div style={{ background: '#f0f2f5', padding: '24px', fontFamily: 'sans-serif' }}>
      <div style={{ background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
        <h1 style={{ color: '#002FA7', borderBottom: '2px solid #f0f2f5', paddingBottom: '16px', margin: '0 0 24px 0' }}>
          商品池 (Product Pool)
        </h1>
        
        <FilterBar
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          category={category}
          setCategory={setCategory}
          shopList={shopList}
          onSearch={handleSearch}
          // [修改] 传递新的 props 给 FilterBar
          filters={filters}
          onFilterChange={handleFilterChange}
          onRefreshImages={handleRefreshImages}
          isRefreshing={isRefreshing}
          onBatchUpdate={handleBatchUpdate}
          isUpdatingSamples={isUpdatingSamples}
          user={user}
        />

        <ProductTable
          products={products}
          isLoading={isLoading}
          error={error}
          user={user}
          backendUrl={backendUrl}
          onImageClick={handleImageClick}
          onEdit={handleOpenEditModal}
          onDelete={handleDelete}
        />
        
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalProducts={totalProducts}
          onPageChange={setCurrentPage}
        />
      </div>
      
      {/* 弹窗部分保持不变 */}
      {isModalOpen && (
        <div 
          style={{
            position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
            backgroundColor: 'rgba(0, 0, 0, 0.8)', display: 'flex',
            justifyContent: 'center', alignItems: 'center',
            zIndex: 1000, cursor: 'pointer'
          }}
          onClick={handleCloseModal}
        >
          <img 
            src={selectedImage} 
            alt="放大查看" 
            style={{ 
              maxWidth: '90%', maxHeight: '90%', objectFit: 'contain',
              cursor: 'default'
            }}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {isEditModalOpen && (
        <div style={{
            position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
            backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex',
            justifyContent: 'center', alignItems: 'center', zIndex: 999
        }}>
          <ProductForm 
            initialData={editingProduct} 
            onSuccess={handleCloseEditModal} 
          />
        </div>
      )}
    </div>
  );
}

export default Pool;