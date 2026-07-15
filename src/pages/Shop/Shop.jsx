import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Search, Star, Heart, ShoppingCart, Eye, X, Filter } from 'lucide-react';
import './Shop.css';

export default function Shop({ 
  products, 
  categories, 
  cart, 
  onAddToCart, 
  wishlist, 
  onToggleWishlist 
}) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const categoryParam = searchParams.get('category');
  const searchParam = searchParams.get('search');

  // Filter States
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('popular');
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  // Sync with searchParams on mount/change
  useEffect(() => {
    if (categoryParam) {
      // Find case-insensitive matching category
      const found = categories.find(c => c.toLowerCase() === categoryParam.toLowerCase());
      setSelectedCategory(found || 'All');
    } else {
      setSelectedCategory('All');
    }

    if (searchParam) {
      setSearchQuery(searchParam);
    }
  }, [categoryParam, searchParam, categories]);

  // Filtering Logic
  const activeProducts = products.filter(p => !p.isDeleted && p.status !== 'draft');

  const filteredProducts = activeProducts.filter(product => {
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          product.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          product.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Sorting Logic
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    const finalPriceA = a.discountPrice || a.price;
    const finalPriceB = b.discountPrice || b.price;

    if (sortBy === 'price-asc') return finalPriceA - finalPriceB;
    if (sortBy === 'price-desc') return finalPriceB - finalPriceA;
    if (sortBy === 'rating') return b.rating - a.rating;
    // Default or popular (by stock or rating combo)
    return b.rating - a.rating;
  });

  const getStockStatus = (qty) => {
    if (qty <= 0) return { label: "Out of Stock", class: "stock-out" };
    if (qty < 10) return { label: `Low Stock (${qty} left)`, class: "stock-low" };
    return { label: "In Stock", class: "stock-ok" };
  };

  const isProductInWishlist = (id) => wishlist.some(item => item.id === id);

  return (
    <div className="shop-page-wrapper animate-fade-in">
      <div className="container">
        
        {/* Banner Section */}
        <div style={{ background: 'linear-gradient(135deg, #1B5E20 0%, #388E3C 100%)', borderRadius: 'var(--shop-radius)', padding: '40px', color: 'var(--white)', marginBottom: '32px', boxShadow: '0 8px 25px rgba(27, 94, 32, 0.15)' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.2rem', fontWeight: '800', marginBottom: '8px' }}>HYKR Shop</h1>
          <p style={{ fontSize: '1rem', color: 'rgba(255, 255, 255, 0.85)', maxWidth: '600px' }}>
            Gear up with premium, field-tested outdoor equipment curated for Alpinists, Backcountry Hikers, and Trail Blazors.
          </p>
        </div>

        <div className="shop-container">
          
          {/* 1. Left Sidebar: Categories */}
          <aside className="shop-sidebar">
            <div className="filter-section">
              <h3 className="filter-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Filter size={16} /> Categories
              </h3>
              <div className="category-list">
                <button 
                  className={`category-item-btn ${selectedCategory === 'All' ? 'active' : ''}`}
                  onClick={() => setSelectedCategory('All')}
                >
                  <span>All Equipment</span>
                  <span className="category-count">{activeProducts.length}</span>
                </button>

                {categories.map((cat, idx) => {
                  const count = activeProducts.filter(p => p.category === cat).length;
                  return (
                    <button 
                      key={idx}
                      className={`category-item-btn ${selectedCategory === cat ? 'active' : ''}`}
                      onClick={() => setSelectedCategory(cat)}
                    >
                      <span>{cat}</span>
                      <span className="category-count">{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            
            <div style={{ marginTop: '20px', padding: '16px', backgroundColor: 'var(--shop-bg-light)', borderRadius: '8px', border: '1px solid var(--shop-border)', fontSize: '0.8rem', color: 'var(--shop-text-muted)', lineHeight: '1.4' }}>
              <strong>🌲 Eco-Guaranteed</strong>
              <p style={{ marginTop: '6px' }}>1% of all gear purchases goes directly to national park trail restorations and wilderness search & rescue funds.</p>
            </div>
          </aside>

          {/* 2. Main Content Grid */}
          <div className="shop-main-panel">
            
            {/* Toolbar: Search & Sort */}
            <div className="shop-toolbar">
              <div className="search-input-wrapper">
                <Search size={18} />
                <input 
                  type="text"
                  className="form-control"
                  placeholder="Search gear by name, tags, category..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="toolbar-actions">
                <span style={{ fontSize: '0.85rem', color: 'var(--shop-text-muted)', fontWeight: '500' }}>
                  Showing {sortedProducts.length} items
                </span>
                
                <select 
                  className="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="popular">Sort: Featured</option>
                  <option value="rating">Sort: Customer Rating</option>
                  <option value="price-asc">Sort: Price (Low to High)</option>
                  <option value="price-desc">Sort: Price (High to Low)</option>
                </select>
              </div>
            </div>

            {/* Products Grid */}
            {sortedProducts.length === 0 ? (
              <div className="hykr-card text-center" style={{ padding: '60px var(--space-lg)' }}>
                <h3 style={{ fontSize: '1.25rem', color: 'var(--shop-text-dark)', marginBottom: '8px' }}>No Gear Found</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--shop-text-muted)', marginBottom: '20px' }}>
                  No products matched your search or category filter. Try clear search strings.
                </p>
                <button 
                  className="btn btn-primary"
                  onClick={() => { setSelectedCategory('All'); setSearchQuery(''); }}
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="products-grid">
                {sortedProducts.map((product) => {
                  const hasDiscount = product.discountPrice !== null;
                  const displayPrice = hasDiscount ? product.discountPrice : product.price;
                  const inWishlist = isProductInWishlist(product.id);
                  const stock = getStockStatus(product.stockQuantity);

                  return (
                    <div className="product-card" key={product.id}>
                      {hasDiscount && <div className="product-card-badge">Sale</div>}
                      
                      <button 
                        className={`product-card-wishlist-btn ${inWishlist ? 'active' : ''}`}
                        onClick={() => onToggleWishlist(product)}
                        title={inWishlist ? "Remove from Wishlist" : "Add to Wishlist"}
                      >
                        <Heart size={18} fill={inWishlist ? "var(--shop-red)" : "none"} />
                      </button>

                      <div className="product-card-img-wrapper">
                        <img 
                          src={product.images[0]} 
                          alt={product.name} 
                          className="product-card-img" 
                          onClick={() => navigate(`/shop/product/${product.id}`)}
                          style={{ cursor: 'pointer' }}
                        />
                      </div>

                      <span className="product-card-category">{product.category}</span>
                      <h3 
                        className="product-card-name"
                        onClick={() => navigate(`/shop/product/${product.id}`)}
                        style={{ cursor: 'pointer' }}
                      >
                        {product.name}
                      </h3>

                      <div className="product-card-rating">
                        <div style={{ display: 'flex', gap: '2px' }}>
                          {[...Array(5)].map((_, i) => (
                            <Star 
                              key={i} 
                              size={12} 
                              className={i < Math.floor(product.rating) ? 'star-icon' : ''} 
                              style={{ color: i < Math.floor(product.rating) ? 'var(--shop-accent)' : '#CFD8DC', fill: i < Math.floor(product.rating) ? 'var(--shop-accent)' : 'none' }}
                            />
                          ))}
                        </div>
                        <span>({product.rating.toFixed(1)})</span>
                      </div>

                      <span className={`product-card-stock-label ${stock.class}`}>
                        ● {stock.label}
                      </span>

                      <div className="product-card-footer">
                        <div className="product-card-price-box">
                          {hasDiscount && (
                            <span className="product-card-old-price">${product.price.toFixed(2)}</span>
                          )}
                          <span className="product-card-price">${displayPrice.toFixed(2)}</span>
                        </div>

                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button 
                            className="quick-view-btn"
                            onClick={() => setQuickViewProduct(product)}
                            title="Quick View"
                          >
                            <Eye size={14} />
                          </button>
                          
                          <button 
                            className="btn btn-primary"
                            style={{ padding: '6px 12px', borderRadius: '8px', fontSize: '0.8rem' }}
                            onClick={() => onAddToCart(product, 1)}
                            disabled={product.stockQuantity <= 0}
                          >
                            <ShoppingCart size={14} /> Add
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

          </div>

        </div>

      </div>

      {/* QUICK VIEW MODAL */}
      {quickViewProduct && (
        <div 
          style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(38, 50, 56, 0.5)', backdropFilter: 'blur(5px)', zIndex: 2100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}
          onClick={() => setQuickViewProduct(null)}
        >
          <div 
            className="hykr-card animate-fade-in"
            style={{ backgroundColor: 'var(--white)', border: '1px solid var(--shop-border)', borderRadius: '16px', maxWidth: '680px', width: '100%', padding: '24px', position: 'relative', flexDirection: 'row', gap: '24px', flexWrap: 'wrap', maxHeight: '90vh', overflowY: 'auto' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: 'var(--shop-text-muted)', cursor: 'pointer', zIndex: 20 }}
              onClick={() => setQuickViewProduct(null)}
            >
              <X size={20} />
            </button>

            {/* Left side: Image */}
            <div style={{ flex: '1 1 260px', position: 'relative' }}>
              <div style={{ aspectRatio: '4/3', borderRadius: '8px', overflow: 'hidden', background: '#F8FAF9', border: '1px solid var(--shop-border)' }}>
                <img 
                  src={quickViewProduct.images[0]} 
                  alt={quickViewProduct.name} 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                />
              </div>
              
              <div style={{ display: 'flex', gap: '8px', marginTop: '10px', overflowX: 'auto' }}>
                {quickViewProduct.images.slice(0, 3).map((img, i) => (
                  <div key={i} style={{ width: '60px', height: '45px', borderRadius: '4px', overflow: 'hidden', border: '1px solid var(--shop-border)' }}>
                    <img src={img} alt="thumb" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                ))}
              </div>
            </div>

            {/* Right side: Description */}
            <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <span className="product-card-category">{quickViewProduct.category}</span>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', fontWeight: '800', lineHeight: '1.2' }}>
                  {quickViewProduct.name}
                </h2>
                <div className="product-card-rating" style={{ margin: '6px 0 0 0' }}>
                  <div style={{ display: 'flex', gap: '2px' }}>
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={12} style={{ color: i < Math.floor(quickViewProduct.rating) ? 'var(--shop-accent)' : '#CFD8DC', fill: i < Math.floor(quickViewProduct.rating) ? 'var(--shop-accent)' : 'none' }} />
                    ))}
                  </div>
                  <span>({quickViewProduct.rating.toFixed(1)} rating)</span>
                </div>
              </div>

              <p style={{ fontSize: '0.85rem', color: 'var(--shop-text-muted)', lineHeight: '1.5' }}>
                {quickViewProduct.description}
              </p>

              <div>
                <span style={{ fontSize: '0.78rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--shop-text-dark)', display: 'block', marginBottom: '4px' }}>Key features:</span>
                <ul style={{ paddingLeft: '16px', fontSize: '0.8rem', color: 'var(--shop-text-muted)', listStyle: 'disc' }}>
                  {quickViewProduct.features.slice(0, 3).map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--shop-border)', paddingTop: '12px', marginTop: 'auto' }}>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {quickViewProduct.discountPrice && (
                    <span style={{ textDecoration: 'line-through', color: 'var(--shop-text-muted)', fontSize: '0.78rem' }}>${quickViewProduct.price.toFixed(2)}</span>
                  )}
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: '850', color: 'var(--shop-primary)' }}>
                    ${(quickViewProduct.discountPrice || quickViewProduct.price).toFixed(2)}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button 
                    className="btn btn-secondary"
                    style={{ padding: '8px 12px' }}
                    onClick={() => {
                      onToggleWishlist(quickViewProduct);
                    }}
                  >
                    <Heart size={16} fill={isProductInWishlist(quickViewProduct.id) ? "var(--shop-red)" : "none"} />
                  </button>

                  <button 
                    className="btn btn-primary"
                    style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                    onClick={() => {
                      onAddToCart(quickViewProduct, 1);
                      setQuickViewProduct(null);
                    }}
                    disabled={quickViewProduct.stockQuantity <= 0}
                  >
                    <ShoppingCart size={16} /> Add to Cart
                  </button>
                </div>
              </div>

              <Link 
                to={`/shop/product/${quickViewProduct.id}`}
                style={{ fontSize: '0.8rem', color: 'var(--shop-primary)', fontWeight: '700', textAlign: 'center', display: 'block', marginTop: '8px' }}
                onClick={() => setQuickViewProduct(null)}
              >
                View Full Specs & Details →
              </Link>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
