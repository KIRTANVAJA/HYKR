import React, { useState, useEffect } from 'react';
import { 
  Package, PlusCircle, Tags, Receipt, AlertTriangle, 
  BarChart2, Search, Trash2, Edit, Save, Plus, X, Check, Eye, Star, RotateCcw
} from 'lucide-react';
import { useCMS } from '../../context/CMSContext';
import '../Shop/Shop.css';

export default function AdminProducts({ activeSection = 'catalog' }) {
  const { 
    products, addProduct, updateProduct, deleteProduct, restoreProduct,
    shopCategories: categories, setShopCategories: onUpdateCategories,
    orders, setOrders,
    applyBulkAction
  } = useCMS();

  const [activeTab, setActiveTab] = useState(activeSection);
  const [listTab, setListTab] = useState('active'); // 'active', 'trash' (for soft-deleted)
  
  // Sync tab with route prop changes
  useEffect(() => {
    setActiveTab(activeSection);
  }, [activeSection]);

  // Form States (for Add / Edit Product)
  const [isEditing, setIsEditing] = useState(null); // stores product ID if editing
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodDiscountPrice, setProdDiscountPrice] = useState('');
  const [prodStock, setProdStock] = useState('');
  const [prodSku, setProdSku] = useState('');
  const [prodImages, setProdImages] = useState('');
  const [prodFeatures, setProdFeatures] = useState('');
  const [prodStatus, setProdStatus] = useState('published'); // 'published' | 'draft'
  const [prodFeatured, setProdFeatured] = useState(false);
  // Specs key-value collection
  const [prodSpecs, setProdSpecs] = useState([{ key: '', val: '' }]);

  // Filter States for products list
  const [listSearch, setListSearch] = useState('');
  const [listCategory, setListCategory] = useState('All');

  // Bulk action states
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkAction, setBulkAction] = useState('');

  // Category Manage Form
  const [newCatName, setNewCatName] = useState('');

  // Selected Order for Detail Modal
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Initialize category form default
  useEffect(() => {
    if (categories.length > 0 && !prodCategory) {
      setProdCategory(categories[0]);
    }
  }, [categories, prodCategory]);

  // Form setup for Editing
  const handleEditTrigger = (p) => {
    setIsEditing(p.id);
    setProdName(p.name);
    setProdCategory(p.category);
    setProdDesc(p.description);
    setProdPrice(p.price);
    setProdDiscountPrice(p.discountPrice || '');
    setProdStock(p.stockQuantity);
    setProdSku(p.sku);
    setProdImages(p.images.join(', '));
    setProdFeatures(p.features.join('\n'));
    setProdStatus(p.status || 'published');
    setProdFeatured(!!p.isFeatured);
    
    const specEntries = Object.entries(p.specifications || {}).map(([k, v]) => ({ key: k, val: v }));
    setProdSpecs(specEntries.length > 0 ? specEntries : [{ key: '', val: '' }]);
    
    setActiveTab('add');
  };

  const handleClearForm = () => {
    setIsEditing(null);
    setProdName('');
    setProdCategory(categories[0] || '');
    setProdDesc('');
    setProdPrice('');
    setProdDiscountPrice('');
    setProdStock('');
    setProdSku('');
    setProdImages('');
    setProdFeatures('');
    setProdStatus('published');
    setProdFeatured(false);
    setProdSpecs([{ key: '', val: '' }]);
  };

  // Submit Product Form
  const handleProductSubmit = (e) => {
    e.preventDefault();
    if (!prodName || !prodPrice || !prodSku) return;

    // Convert comma-separated images and line-broken features
    const imagesArr = prodImages.split(',').map(s => s.trim()).filter(s => s !== '');
    const defaultImages = imagesArr.length > 0 ? imagesArr : ["https://images.unsplash.com/photo-1501555088652-021faa106b9b?w=600&auto=format&fit=crop&q=80"];
    const featuresArr = prodFeatures.split('\n').map(s => s.trim()).filter(s => s !== '');

    // Convert specs array back to object
    const specsObj = {};
    prodSpecs.forEach(item => {
      if (item.key.trim() && item.val.trim()) {
        specsObj[item.key.trim()] = item.val.trim();
      }
    });

    const productPayload = {
      name: prodName,
      category: prodCategory,
      price: parseFloat(prodPrice),
      discountPrice: prodDiscountPrice ? parseFloat(prodDiscountPrice) : null,
      stockQuantity: parseInt(prodStock) || 0,
      sku: prodSku,
      images: defaultImages,
      description: prodDesc,
      features: featuresArr,
      specifications: specsObj,
      status: prodStatus,
      isFeatured: prodFeatured
    };

    if (isEditing) {
      updateProduct(isEditing, productPayload);
      alert(`✅ Product "${prodName}" updated successfully!`);
    } else {
      addProduct(productPayload);
      alert(`🎉 Product "${prodName}" added successfully!`);
    }

    handleClearForm();
    setActiveTab('all');
  };

  // Specs helpers
  const addSpecRow = () => setProdSpecs([...prodSpecs, { key: '', val: '' }]);
  const removeSpecRow = (idx) => setProdSpecs(prodSpecs.filter((_, i) => i !== idx));
  const updateSpecRow = (idx, field, value) => {
    setProdSpecs(prodSpecs.map((item, i) => i === idx ? { ...item, [field]: value } : item));
  };

  // Delete Product
  const handleDeleteProduct = (id, hard = false) => {
    const confirmMsg = hard 
      ? "⚠️ PERMANENT DELETE: This cannot be undone. Remove this product entirely?"
      : "Move this product to the CMS Trash? (Soft Delete)";
    
    if (window.confirm(confirmMsg)) {
      deleteProduct(id, hard);
      setSelectedIds(prev => prev.filter(x => x !== id));
    }
  };

  // Restore Product
  const handleRestoreProduct = (id) => {
    restoreProduct(id);
    alert("Product restored to active catalog.");
  };

  // Create Category
  const handleCreateCategory = (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    if (categories.includes(newCatName.trim())) {
      alert("Category already exists.");
      return;
    }
    onUpdateCategories([...categories, newCatName.trim()]);
    setNewCatName('');
  };

  // Delete Category
  const handleDeleteCategory = (cat) => {
    const linkedCount = products.filter(p => p.category === cat).length;
    if (linkedCount > 0) {
      alert(`Cannot delete: ${linkedCount} products are linked to this category. Reassign them first.`);
      return;
    }
    if (window.confirm(`Delete category "${cat}"?`)) {
      onUpdateCategories(categories.filter(c => c !== cat));
    }
  };

  // Filter Products List
  const filteredList = products.filter(p => {
    const matchDeleted = listTab === 'trash' ? p.isDeleted : !p.isDeleted;
    const matchCat = listCategory === 'All' || p.category === listCategory;
    const matchSearch = p.name.toLowerCase().includes(listSearch.toLowerCase()) || 
                        p.sku.toLowerCase().includes(listSearch.toLowerCase()) ||
                        p.description.toLowerCase().includes(listSearch.toLowerCase());
    return matchDeleted && matchCat && matchSearch;
  });

  // Bulk Actions
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(filteredList.map(p => p.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id, checked) => {
    if (checked) {
      setSelectedIds(prev => [...prev, id]);
    } else {
      setSelectedIds(prev => prev.filter(x => x !== id));
    }
  };

  const handleApplyBulkAction = () => {
    if (selectedIds.length === 0 || !bulkAction) return;
    
    if (window.confirm(`Apply bulk action "${bulkAction}" to ${selectedIds.length} items?`)) {
      applyBulkAction('products', selectedIds, bulkAction);
      setSelectedIds([]);
      setBulkAction('');
      alert("Bulk operation applied successfully!");
    }
  };

  // Order status update
  const handleUpdateOrderStatus = (orderId, newStatus) => {
    const updated = orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o);
    setOrders(updated);
    if (selectedOrder && selectedOrder.id === orderId) {
      setSelectedOrder({ ...selectedOrder, status: newStatus });
    }
  };

  // Telemetry Calculations
  const lowStockProducts = products.filter(p => !p.isDeleted && p.stockQuantity > 0 && p.stockQuantity < 10);
  const outOfStockProducts = products.filter(p => !p.isDeleted && p.stockQuantity <= 0);

  const totalRevenue = orders
    .filter(o => o.status !== 'canceled')
    .reduce((sum, o) => sum + o.total, 0);

  // Best selling products simulation
  const salesMap = {};
  orders.forEach(o => {
    if (o.status !== 'canceled') {
      o.items.forEach(item => {
        salesMap[item.name] = (salesMap[item.name] || 0) + item.quantity;
      });
    }
  });

  const bestSellers = Object.entries(salesMap)
    .map(([name, qty]) => ({ name, qty }))
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 3);

  // Revenue simulator charts (bar data)
  const monthLabels = ["Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun"];
  const baseRevenue = [3200, 4800, 4100, 5600, 7100, 8400]; // simulated past months
  // Fix undefined subtotal bug: reference totalRevenue instead
  const currentMonthRevenue = totalRevenue > 0 ? (totalRevenue + 9200) : 9200; // sum orders revenue with base
  const monthlyRevenueData = [...baseRevenue, currentMonthRevenue];
  const maxRevenue = Math.max(...monthlyRevenueData) * 1.15;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontFamily: 'var(--font-display)', color: 'var(--text-dark)' }}>
            Shop Product Control Console
          </h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Manage catalog pricing, update inventory levels, process orders, and review sales analytics.
          </p>
        </div>

        {/* Dynamic Revenue badge */}
        <div style={{ padding: '8px 16px', backgroundColor: 'var(--light-green)', borderRadius: '20px', border: '1px solid var(--border-focus)', color: 'var(--primary-green)', fontWeight: '750', fontSize: '0.9rem' }}>
          Simulated Store Revenue: ${totalRevenue.toFixed(2)}
        </div>
      </div>

      {/* Tabs Subnavigation */}
      <div className="admin-tabs-nav">
        <button 
          className={`admin-tab-btn ${activeTab === 'catalog' ? 'active' : ''}`}
          onClick={() => { setActiveTab('catalog'); handleClearForm(); }}
        >
          <Package size={16} /> Catalog
        </button>
        <button 
          className={`admin-tab-btn ${activeTab === 'add' ? 'active' : ''}`}
          onClick={() => setActiveTab('add')}
        >
          <PlusCircle size={16} /> {isEditing ? "Modify Product" : "Add Product"}
        </button>
        <button 
          className={`admin-tab-btn ${activeTab === 'categories' ? 'active' : ''}`}
          onClick={() => { setActiveTab('categories'); handleClearForm(); }}
        >
          <Tags size={16} /> Categories
        </button>
        <button 
          className={`admin-tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => { setActiveTab('orders'); handleClearForm(); }}
        >
          <Receipt size={16} /> Orders
        </button>
        <button 
          className={`admin-tab-btn ${activeTab === 'inventory' ? 'active' : ''}`}
          onClick={() => { setActiveTab('inventory'); handleClearForm(); }}
        >
          <AlertTriangle size={16} /> Inventory
        </button>
        <button 
          className={`admin-tab-btn ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => { setActiveTab('analytics'); handleClearForm(); }}
        >
          <BarChart2 size={16} /> Analytics
        </button>
      </div>

      {/* TAB 1: ALL PRODUCTS LIST */}
      {activeTab === 'catalog' && (
        <div className="admin-card-table-wrapper">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '15px' }}>
            
            {/* List Tab Switcher (Active vs Trash) */}
            <div style={{ display: 'flex', gap: '10px' }}>
              <button 
                onClick={() => { setListTab('active'); setSelectedIds([]); }} 
                className={`btn ${listTab === 'active' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '6px 14px', fontSize: '0.8rem', backgroundColor: listTab === 'active' ? 'var(--primary-green)' : 'transparent', color: listTab === 'active' ? 'var(--white)' : 'var(--text-muted)' }}
              >
                Active Catalog ({products.filter(p => !p.isDeleted).length})
              </button>
              <button 
                onClick={() => { setListTab('trash'); setSelectedIds([]); }} 
                className={`btn ${listTab === 'trash' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '6px 14px', fontSize: '0.8rem', backgroundColor: listTab === 'trash' ? 'var(--danger-red)' : 'transparent', color: listTab === 'trash' ? 'var(--white)' : 'var(--text-muted)' }}
              >
                Trash Console ({products.filter(p => p.isDeleted).length})
              </button>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexGrow: 1, justifyContent: 'flex-end', flexWrap: 'wrap', alignItems: 'center' }}>
              
              {/* Bulk Actions Console */}
              {selectedIds.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', border: '1px solid var(--border-color)', padding: '4px 10px', borderRadius: '8px', backgroundColor: 'var(--bg-light)' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: '700' }}>{selectedIds.length} Selected:</span>
                  <select 
                    value={bulkAction} 
                    onChange={(e) => setBulkAction(e.target.value)} 
                    style={{ fontSize: '0.75rem', padding: '2px', border: '1px solid var(--border-color)', borderRadius: '4px' }}
                  >
                    <option value="">Choose Bulk Action</option>
                    {listTab === 'active' ? (
                      <>
                        <option value="publish">Set to Published</option>
                        <option value="draft">Set to Draft</option>
                        <option value="feature">Feature Items</option>
                        <option value="unfeature">Unfeature Items</option>
                        <option value="soft_delete">Soft Delete</option>
                      </>
                    ) : (
                      <>
                        <option value="restore">Restore Items</option>
                        <option value="delete_permanent">Delete Permanently</option>
                      </>
                    )}
                  </select>
                  <button onClick={handleApplyBulkAction} className="btn btn-primary" style={{ padding: '2px 8px', fontSize: '0.7rem' }}>
                    Apply
                  </button>
                </div>
              )}

              {/* Search and Category filters */}
              <div className="admin-table-search-bar" style={{ maxWidth: '200px' }}>
                <Search size={16} />
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="Search name, SKU, desc..."
                  value={listSearch}
                  onChange={(e) => setListSearch(e.target.value)}
                />
              </div>

              <select 
                className="form-control"
                style={{ maxWidth: '150px', height: '38px', padding: '0 12px' }}
                value={listCategory}
                onChange={(e) => setListCategory(e.target.value)}
              >
                <option value="All">All Categories</option>
                {categories.map((c, idx) => (
                  <option key={idx} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="admin-responsive-table">
            <table className="admin-table">
              <thead>
                <tr>
                  <th style={{ width: '30px' }}>
                    <input 
                      type="checkbox" 
                      onChange={handleSelectAll} 
                      checked={filteredList.length > 0 && selectedIds.length === filteredList.length}
                    />
                  </th>
                  <th>Product Details</th>
                  <th>Category</th>
                  <th>SKU</th>
                  <th>Price</th>
                  <th>Stock Qty</th>
                  <th>Status</th>
                  <th>Featured</th>
                  <th style={{ textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredList.length === 0 ? (
                  <tr>
                    <td colSpan="9" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px 0' }}>
                      No products found matching filters.
                    </td>
                  </tr>
                ) : (
                  filteredList.map((p) => {
                    const stockLabel = p.stockQuantity <= 0 ? "Out of Stock" : (p.stockQuantity < 10 ? `Low (${p.stockQuantity})` : `Ok (${p.stockQuantity})`);
                    const stockClass = p.stockQuantity <= 0 ? "out-of-stock-badge" : (p.stockQuantity < 10 ? "low-stock-badge" : "badge-active");

                    return (
                      <tr key={p.id}>
                        <td>
                          <input 
                            type="checkbox" 
                            checked={selectedIds.includes(p.id)}
                            onChange={(e) => handleSelectOne(p.id, e.target.checked)}
                          />
                        </td>
                        <td style={{ fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <img src={p.images[0]} alt={p.name} style={{ width: '36px', height: '36px', borderRadius: '4px', objectFit: 'cover' }} />
                          <span style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={p.name}>{p.name}</span>
                        </td>
                        <td>{p.category}</td>
                        <td style={{ fontFamily: 'monospace' }}>{p.sku}</td>
                        <td>
                          {p.discountPrice ? (
                            <div>
                              <span style={{ textDecoration: 'line-through', color: 'var(--text-muted)', fontSize: '0.8rem', marginRight: '6px' }}>${p.price.toFixed(2)}</span>
                              <strong style={{ color: 'var(--primary-green)' }}>${p.discountPrice.toFixed(2)}</strong>
                            </div>
                          ) : (
                            <span>${p.price.toFixed(2)}</span>
                          )}
                        </td>
                        <td>
                          <span className={`admin-status-badge ${stockClass}`} style={{ fontSize: '0.65rem' }}>
                            {stockLabel}
                          </span>
                        </td>
                        <td>
                          <span className={`admin-status-badge ${p.status === 'published' ? 'badge-active' : 'badge-suspended'}`}>
                            {p.status || 'published'}
                          </span>
                        </td>
                        <td>
                          <button 
                            onClick={() => updateProduct(p.id, { isFeatured: !p.isFeatured })}
                            style={{ background: 'none', border: 'none', color: p.isFeatured ? 'var(--accent-gold)' : 'var(--text-muted)', cursor: 'pointer' }}
                            title={p.isFeatured ? "Featured" : "Click to feature"}
                          >
                            <Star size={18} fill={p.isFeatured ? "currentColor" : "none"} />
                          </button>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                            {listTab === 'active' ? (
                              <>
                                <button 
                                  className="btn btn-secondary" 
                                  style={{ padding: '6px 8px', borderRadius: '6px' }}
                                  onClick={() => handleEditTrigger(p)}
                                  title="Edit Product"
                                >
                                  <Edit size={14} />
                                </button>
                                <button 
                                  className="btn btn-danger" 
                                  style={{ padding: '6px 8px', borderRadius: '6px' }}
                                  onClick={() => handleDeleteProduct(p.id, false)}
                                  title="Soft Delete"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </>
                            ) : (
                              <>
                                <button 
                                  className="btn btn-secondary" 
                                  style={{ padding: '6px 8px', borderRadius: '6px', backgroundColor: 'var(--light-green)', border: 'none', color: 'var(--primary-green)' }}
                                  onClick={() => handleRestoreProduct(p.id)}
                                  title="Restore Product"
                                >
                                  <RotateCcw size={14} />
                                </button>
                                <button 
                                  className="btn btn-danger" 
                                  style={{ padding: '6px 8px', borderRadius: '6px' }}
                                  onClick={() => handleDeleteProduct(p.id, true)}
                                  title="Delete Permanently"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: ADD / EDIT PRODUCT FORM */}
      {activeTab === 'add' && (
        <div className="admin-card-table-wrapper animate-fade-in">
          <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', fontFamily: 'var(--font-display)' }}>
            {isEditing ? `Modify Product Profile: ${prodName}` : "Create New Gear Listing"}
          </h3>

          <form onSubmit={handleProductSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            
            {/* Grid 1 */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
              <div>
                <label className="admin-form-label">Gear Name *</label>
                <input 
                  type="text" 
                  className="admin-form-input" 
                  placeholder="e.g. Glacier Peak Trail Pole"
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="admin-form-label">Category *</label>
                <select 
                  className="admin-form-input"
                  value={prodCategory}
                  onChange={(e) => setProdCategory(e.target.value)}
                  required
                >
                  {categories.map((c, idx) => (
                    <option key={idx} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="admin-form-label">Unique SKU Code *</label>
                <input 
                  type="text" 
                  className="admin-form-input" 
                  placeholder="e.g. GER-TENT-4P"
                  value={prodSku}
                  onChange={(e) => setProdSku(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Grid 2 */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
              <div>
                <label className="admin-form-label">Base Price ($) *</label>
                <input 
                  type="number" 
                  step="0.01"
                  min="0"
                  className="admin-form-input" 
                  placeholder="89.99"
                  value={prodPrice}
                  onChange={(e) => setProdPrice(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="admin-form-label">Discount Price ($) [Optional]</label>
                <input 
                  type="number" 
                  step="0.01"
                  min="0"
                  className="admin-form-input" 
                  placeholder="Leave empty if no active discount"
                  value={prodDiscountPrice}
                  onChange={(e) => setProdDiscountPrice(e.target.value)}
                />
              </div>

              <div>
                <label className="admin-form-label">Inventory Stock Quantity *</label>
                <input 
                  type="number" 
                  min="0"
                  className="admin-form-input" 
                  placeholder="24"
                  value={prodStock}
                  onChange={(e) => setProdStock(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="admin-form-label">Publishing Status</label>
                <select 
                  className="admin-form-input"
                  value={prodStatus}
                  onChange={(e) => setProdStatus(e.target.value)}
                >
                  <option value="published">Published (Visible on Shop)</option>
                  <option value="draft">Draft (CMS only)</option>
                </select>
              </div>
            </div>

            {/* Image URLs input */}
            <div>
              <label className="admin-form-label">Product Image Links (Comma-separated URLs)</label>
              <textarea 
                className="admin-form-input" 
                rows="2"
                placeholder="https://images.unsplash.com/..., https://images.unsplash.com/..."
                value={prodImages}
                onChange={(e) => setProdImages(e.target.value)}
              />
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Separate multiple URLs with commas. Standard unsplash link is used as placeholder if empty.</span>
            </div>

            {/* Description */}
            <div>
              <label className="admin-form-label">Detailed Description Summary</label>
              <textarea 
                className="admin-form-input" 
                rows="3"
                placeholder="Describe key specs, field capabilities, water resistance..."
                value={prodDesc}
                onChange={(e) => setProdDesc(e.target.value)}
              />
            </div>

            {/* Features list */}
            <div>
              <label className="admin-form-label">Core Features list (One item per line)</label>
              <textarea 
                className="admin-form-input" 
                rows="3"
                placeholder="Ultralight Carbon Fiber shaft
Anti-shock spring mechanism
Tungsten-carbide safety tips"
                value={prodFeatures}
                onChange={(e) => setProdFeatures(e.target.value)}
              />
            </div>

            {/* Specifications dynamic key-value table */}
            <div>
              <label className="admin-form-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Technical Specifications (Parameters)</span>
                <button type="button" onClick={addSpecRow} className="btn btn-secondary" style={{ padding: '2px 8px', fontSize: '0.72rem', display: 'flex', alignItems: 'center', gap: '2px' }}>
                  <Plus size={12} /> Add Spec row
                </button>
              </label>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '6px' }}>
                {prodSpecs.map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <input 
                      type="text" 
                      placeholder="Specification key (e.g. Weight)" 
                      className="admin-form-input"
                      style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                      value={item.key}
                      onChange={(e) => updateSpecRow(idx, 'key', e.target.value)}
                    />
                    <input 
                      type="text" 
                      placeholder="Value (e.g. 240g)" 
                      className="admin-form-input"
                      style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                      value={item.val}
                      onChange={(e) => updateSpecRow(idx, 'val', e.target.value)}
                    />
                    <button type="button" onClick={() => removeSpecRow(idx)} className="btn btn-danger" style={{ padding: '8px', border: 'none', backgroundColor: '#FFEBEE', color: 'var(--danger-red)', borderRadius: '6px', cursor: 'pointer' }}>
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '8px 0' }}>
              <input 
                type="checkbox" 
                id="feat_checkbox"
                checked={prodFeatured}
                onChange={(e) => setProdFeatured(e.target.checked)}
              />
              <label htmlFor="feat_checkbox" style={{ fontSize: '0.88rem', fontWeight: '600', cursor: 'pointer' }}>Feature this gear item on the homepage</label>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
              <button type="submit" className="btn btn-primary" style={{ gap: '8px' }}>
                <Save size={16} />
                <span>{isEditing ? "Save Product Settings" : "Deploy Gear Listing"}</span>
              </button>
              <button type="button" className="btn btn-secondary" onClick={handleClearForm}>
                Cancel
              </button>
            </div>

          </form>
        </div>
      )}

      {/* TAB 3: CATEGORIES MANAGER */}
      {activeTab === 'categories' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
          {/* Add Category Form */}
          <div className="admin-card-table-wrapper" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', fontFamily: 'var(--font-display)' }}>Create Category Channel</h3>
            <form onSubmit={handleCreateCategory} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label className="admin-form-label">Category Name</label>
                <input 
                  type="text" 
                  className="admin-form-input" 
                  placeholder="e.g. Navigation devices"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ gap: '6px', width: 'fit-content' }}>
                <Plus size={16} /> Save Category
              </button>
            </form>
          </div>

          {/* List of categories */}
          <div className="admin-card-table-wrapper" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', fontFamily: 'var(--font-display)' }}>Existing Categories Catalog</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {categories.map((c, idx) => {
                const linkedCount = products.filter(p => p.category === c).length;
                return (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', backgroundColor: 'var(--bg-light)', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '0.88rem' }}>
                    <div>
                      <strong>{c}</strong>
                      <span style={{ color: 'var(--text-muted)', marginLeft: '10px' }}>({linkedCount} products)</span>
                    </div>
                    <button 
                      onClick={() => handleDeleteCategory(c)}
                      className="btn btn-danger"
                      style={{ padding: '6px', backgroundColor: '#FFEBEE', border: 'none', color: 'var(--danger-red)', borderRadius: '6px', cursor: 'pointer' }}
                      title="Remove category"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: ORDERS LOG */}
      {activeTab === 'orders' && (
        <div className="admin-card-table-wrapper">
          <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', padding: '20px 20px 0 20px', margin: 0, fontFamily: 'var(--font-display)' }}>Customer Sales & Orders</h3>
          
          <div className="admin-responsive-table">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Order Date</th>
                  <th>Customer Name</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                  <th>Items</th>
                  <th style={{ textAlign: 'center' }}>Details</th>
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px 0' }}>
                      No purchases logged in the store yet.
                    </td>
                  </tr>
                ) : (
                  orders.slice().reverse().map((o) => (
                    <tr key={o.id}>
                      <td style={{ fontWeight: '750', fontFamily: 'monospace' }}>{o.id}</td>
                      <td>{o.date}</td>
                      <td>{o.shippingAddress?.fullName || 'Anonymous Hiker'}</td>
                      <td style={{ fontWeight: '700', color: 'var(--primary-green)' }}>${o.total.toFixed(2)}</td>
                      <td>
                        <span className={`admin-status-badge ${o.status === 'delivered' ? 'badge-active' : (o.status === 'canceled' ? 'badge-suspended' : 'badge-pending')}`}>
                          {o.status.toUpperCase()}
                        </span>
                      </td>
                      <td>{o.items.reduce((sum, item) => sum + item.quantity, 0)} items</td>
                      <td style={{ textAlign: 'center' }}>
                        <button 
                          onClick={() => setSelectedOrder(o)}
                          className="btn btn-secondary"
                          style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* ORDER DETAIL MODAL */}
          {selectedOrder && (
            <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1050 }} onClick={() => setSelectedOrder(null)}>
              <div style={{ backgroundColor: 'var(--white)', padding: '24px', borderRadius: '16px', maxWidth: '600px', width: '90%', maxHeight: '85vh', overflowY: 'auto', boxShadow: '0 10px 40px rgba(0,0,0,0.2)' }} onClick={e => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', marginBottom: '16px' }}>
                  <h3 style={{ fontSize: '1.2rem', margin: 0, fontFamily: 'var(--font-display)' }}>Order Receipt: {selectedOrder.id}</h3>
                  <button onClick={() => setSelectedOrder(null)} style={{ border: 'none', background: 'none', cursor: 'pointer' }}><X size={20} /></button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '0.85rem', marginBottom: '16px' }}>
                  <div>
                    <strong>Shipping Address:</strong>
                    <div style={{ color: 'var(--text-muted)', marginTop: '4px', lineHeight: '1.4' }}>
                      {selectedOrder.shippingAddress?.fullName}<br />
                      {selectedOrder.shippingAddress?.addressLine}<br />
                      {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.postalCode}<br />
                      Phone: {selectedOrder.shippingAddress?.phone}
                    </div>
                  </div>
                  <div>
                    <strong>Payment Method:</strong>
                    <div style={{ color: 'var(--text-muted)', marginTop: '4px' }}>
                      {selectedOrder.paymentDetails?.method === 'card' ? `Credit Card (*${selectedOrder.paymentDetails.cardNumber?.slice(-4) || '1111'})` : 'Cash on Delivery'}
                    </div>
                    <strong style={{ display: 'block', marginTop: '12px' }}>Order Date:</strong>
                    <span style={{ color: 'var(--text-muted)' }}>{selectedOrder.date}</span>
                  </div>
                </div>

                {/* Items */}
                <strong style={{ fontSize: '0.88rem', display: 'block', marginBottom: '8px' }}>Purchased Items:</strong>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '10px', marginBottom: '16px' }}>
                  {selectedOrder.items.map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem', borderBottom: idx === selectedOrder.items.length - 1 ? 'none' : '1px solid var(--border-color)', paddingBottom: idx === selectedOrder.items.length - 1 ? 0 : '8px' }}>
                      <div>
                        <strong>{item.name}</strong>
                        <span style={{ color: 'var(--text-muted)', marginLeft: '10px' }}>Qty: {item.quantity}</span>
                      </div>
                      <strong>${(item.price * item.quantity).toFixed(2)}</strong>
                    </div>
                  ))}
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px dashed var(--border-color)', paddingTop: '8px', marginTop: '4px', fontWeight: '750', fontSize: '0.9rem' }}>
                    <span>Order Total Summary:</span>
                    <span style={{ color: 'var(--primary-green)' }}>${selectedOrder.total.toFixed(2)}</span>
                  </div>
                </div>

                {/* Update status selector */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderTop: '1px solid var(--border-color)', paddingTop: '16px', justifyContent: 'space-between' }}>
                  <div>
                    <span style={{ fontSize: '0.85rem', fontWeight: '700' }}>Manage Order Status:</span>
                    <select 
                      value={selectedOrder.status}
                      onChange={(e) => handleUpdateOrderStatus(selectedOrder.id, e.target.value)}
                      className="admin-form-input"
                      style={{ padding: '6px 10px', fontSize: '0.85rem', width: '150px', display: 'inline-block', marginLeft: '10px', height: '36px' }}
                    >
                      <option value="pending">PENDING</option>
                      <option value="processing">PROCESSING</option>
                      <option value="shipped">SHIPPED</option>
                      <option value="delivered">DELIVERED</option>
                      <option value="canceled">CANCELED</option>
                    </select>
                  </div>

                  <button onClick={() => setSelectedOrder(null)} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: INVENTORY CONFIG & WARNINGS */}
      {activeTab === 'inventory' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Stock Warn lists */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
            
            {/* Out of stock warning */}
            <div className="admin-card" style={{ borderTop: '4px solid #EF5350' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#EF5350', marginBottom: '12px' }}>
                <AlertTriangle size={18} />
                <h4 style={{ margin: 0, fontSize: '0.92rem', fontWeight: '800' }}>CRITICAL WARNING: Out of Stock (0 units)</h4>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {outOfStockProducts.length === 0 ? (
                  <span style={{ color: 'var(--admin-text-muted)', fontSize: '0.78rem' }}>All gear inventory stock levels positive.</span>
                ) : (
                  outOfStockProducts.map(p => (
                    <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--admin-border)', paddingBottom: '6px', fontSize: '0.82rem' }}>
                      <span>📦 <strong>{p.name}</strong> (SKU: {p.sku})</span>
                      <span style={{ backgroundColor: '#FFEBEE', color: '#D32F2F', padding: '2px 6px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 'bold' }}>OUT</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Low stock warning */}
            <div className="admin-card" style={{ borderTop: '4px solid #FFA726' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#E65100', marginBottom: '12px' }}>
                <AlertTriangle size={18} />
                <h4 style={{ margin: 0, fontSize: '0.92rem', fontWeight: '800' }}>LOW STOCK ALERT (Under 10 units)</h4>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {lowStockProducts.length === 0 ? (
                  <span style={{ color: 'var(--admin-text-muted)', fontSize: '0.78rem' }}>No low stock items.</span>
                ) : (
                  lowStockProducts.map(p => (
                    <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--admin-border)', paddingBottom: '6px', fontSize: '0.82rem' }}>
                      <span>📦 <strong>{p.name}</strong> (SKU: {p.sku})</span>
                      <span style={{ backgroundColor: '#FFF3E0', color: '#E65100', padding: '2px 6px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 'bold' }}>{p.stockQuantity} units left</span>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

          {/* Quick Stock Level Editor Table */}
          <div className="admin-card-table-wrapper">
            <h3 style={{ fontSize: '1.05rem', marginBottom: '16px', fontFamily: 'var(--font-display)' }}>Direct Stock Levels Editor</h3>
            <div className="admin-responsive-table">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Product Name</th>
                    <th>Category</th>
                    <th>SKU</th>
                    <th>Stock Quantity</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Update Quantity</th>
                  </tr>
                </thead>
                <tbody>
                  {products.filter(p => !p.isDeleted).map(p => (
                    <tr key={p.id}>
                      <td><strong>{p.name}</strong></td>
                      <td>{p.category}</td>
                      <td style={{ fontFamily: 'monospace' }}>{p.sku}</td>
                      <td>
                        <strong style={{ color: p.stockQuantity === 0 ? '#D32F2F' : (p.stockQuantity < 10 ? '#E65100' : 'var(--admin-text-main)') }}>
                          {p.stockQuantity} units
                        </strong>
                      </td>
                      <td>
                        <span className={`admin-status-badge ${p.status === 'published' ? 'badge-active' : 'badge-suspended'}`}>
                          {p.status}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <input 
                          type="number" 
                          min="0"
                          defaultValue={p.stockQuantity}
                          onBlur={(e) => {
                            const newQty = parseInt(e.target.value);
                            if (!isNaN(newQty) && newQty !== p.stockQuantity) {
                              updateProduct(p.id, { stockQuantity: newQty });
                              alert(`Updated stock level for ${p.name} to ${newQty} units!`);
                            }
                          }}
                          className="form-control"
                          style={{ width: '80px', display: 'inline-block', padding: '4px 8px', height: '30px', textAlign: 'center' }}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* TAB 6: SALES & PERFORMANCE ANALYTICS */}
      {activeTab === 'analytics' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Analytics Overview Cards */}
          <div className="admin-metrics-grid">
            <div className="admin-metric-card">
              <div className="admin-metric-info">
                <span>Total Accumulated Revenue</span>
                <h3>${totalRevenue.toFixed(2)}</h3>
              </div>
              <div className="admin-metric-icon-box" style={{ backgroundColor: 'var(--admin-primary-light)', color: 'var(--admin-primary)' }}>
                <Receipt size={24} />
              </div>
            </div>
            <div className="admin-metric-card">
              <div className="admin-metric-info">
                <span>Total Orders Processed</span>
                <h3>{orders.length}</h3>
              </div>
              <div className="admin-metric-icon-box" style={{ backgroundColor: '#E3F2FD', color: '#1E88E5' }}>
                <Package size={24} />
              </div>
            </div>
            <div className="admin-metric-card">
              <div className="admin-metric-info">
                <span>Completed Deliveries</span>
                <h3>{orders.filter(o => o.status === 'delivered').length}</h3>
              </div>
              <div className="admin-metric-icon-box" style={{ backgroundColor: '#E8F5E9', color: '#2E7D32' }}>
                <Check size={24} />
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '24px' }}>
            
            {/* Sales Revenue bar chart */}
            <div className="admin-card-table-wrapper" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1.05rem', marginBottom: '20px', fontFamily: 'var(--font-display)' }}>Expedition Sales Revenue (USD)</h3>
              <div style={{ display: 'flex', height: '200px', alignItems: 'flex-end', justifyContent: 'space-between', gap: '10px', borderBottom: '1px solid var(--admin-border)', paddingBottom: '10px' }}>
                {monthlyRevenueData.map((val, idx) => {
                  const barPct = (val / maxRevenue) * 100;
                  return (
                    <div key={idx} style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
                      <span style={{ fontSize: '0.68rem', fontWeight: '750', color: 'var(--admin-primary)', marginBottom: '4px' }}>${Math.round(val)}</span>
                      <div style={{ width: '100%', height: `${barPct}%`, backgroundColor: idx === monthlyRevenueData.length - 1 ? 'var(--admin-primary)' : 'rgba(76, 175, 80, 0.4)', borderRadius: '4px 4px 0 0', transition: 'height 0.6s ease' }}></div>
                      <span style={{ fontSize: '0.72rem', color: 'var(--admin-text-muted)', marginTop: '8px', fontWeight: '700' }}>{monthLabels[idx]}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Best Sellers card */}
            <div className="admin-card-table-wrapper" style={{ padding: '24px', display: 'flex', flexDirection: 'column' }}>
              <h3 style={{ fontSize: '1.05rem', marginBottom: '16px', fontFamily: 'var(--font-display)' }}>Best Selling Gear</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flexGrow: 1, justifyContent: 'center' }}>
                {bestSellers.length === 0 ? (
                  <span style={{ color: 'var(--admin-text-muted)', textAlign: 'center', fontSize: '0.85rem' }}>No items sold yet.</span>
                ) : (
                  bestSellers.map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--admin-accent)' }}>#{idx + 1}</span>
                      <div style={{ flexGrow: 1 }}>
                        <strong style={{ fontSize: '0.88rem', color: 'var(--admin-text-main)' }}>{item.name}</strong>
                        <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--admin-bg)', borderRadius: '4px', marginTop: '4px', overflow: 'hidden' }}>
                          <div style={{ width: `${Math.min(100, (item.qty / (bestSellers[0]?.qty || 1)) * 100)}%`, height: '100%', backgroundColor: 'var(--admin-primary)', borderRadius: '4px' }}></div>
                        </div>
                      </div>
                      <span style={{ fontSize: '0.85rem', fontWeight: '750', color: 'var(--admin-text-main)' }}>{item.qty} Sold</span>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
