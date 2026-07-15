import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Star, Heart, ShoppingCart, ArrowLeft, Send, Check } from 'lucide-react';
import './Shop.css';

export default function ProductDetails({ 
  products, 
  onUpdateProducts, 
  onAddToCart, 
  wishlist, 
  onToggleWishlist 
}) {
  const { id } = useParams();
  const navigate = useNavigate();
  
  // Find product by URL param id
  const product = products.find(p => p.id === id);

  // States
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('features'); // description, features, specs, reviews
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [showReviewSuccess, setShowReviewSuccess] = useState(false);

  // Reset states when product ID changes
  useEffect(() => {
    setActiveImageIdx(0);
    setQuantity(1);
    setReviewName('');
    setReviewText('');
    setReviewRating(5);
    setShowReviewSuccess(false);
  }, [id]);

  if (!product) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: '16px' }}>Gear Item Not Found</h2>
        <p style={{ color: 'var(--shop-text-muted)', marginBottom: '24px' }}>
          The outdoor gear item you are looking for does not exist or has been removed.
        </p>
        <Link to="/shop" className="btn btn-primary">Back to Shop</Link>
      </div>
    );
  }

  const hasDiscount = product.discountPrice !== null;
  const displayPrice = hasDiscount ? product.discountPrice : product.price;
  const inWishlist = wishlist.some(item => item.id === product.id);

  // Stock details
  const isOutOfStock = product.stockQuantity <= 0;
  const isLowStock = product.stockQuantity > 0 && product.stockQuantity < 10;

  // Related Products (same category, excluding current product)
  const relatedProducts = products
    .filter(p => p.category === product.category && p.id !== product.id)
    .slice(0, 3);

  // Handle new review submission
  const handleAddReview = (e) => {
    e.preventDefault();
    if (!reviewName.trim() || !reviewText.trim()) return;

    const newReview = {
      user: reviewName,
      rating: parseInt(reviewRating),
      date: new Date().toISOString().split('T')[0],
      text: reviewText
    };

    // Calculate new average rating
    const updatedReviews = [...(product.reviews || []), newReview];
    const totalRating = updatedReviews.reduce((sum, r) => sum + r.rating, 0);
    const newAverageRating = parseFloat((totalRating / updatedReviews.length).toFixed(1));

    // Update product in global state
    const updatedProducts = products.map(p => {
      if (p.id === product.id) {
        return {
          ...p,
          reviews: updatedReviews,
          rating: newAverageRating
        };
      }
      return p;
    });

    onUpdateProducts(updatedProducts);
    setShowReviewSuccess(true);
    setReviewName('');
    setReviewText('');
    setReviewRating(5);

    setTimeout(() => {
      setShowReviewSuccess(false);
    }, 4000);
  };

  const incrementQty = () => {
    if (quantity < product.stockQuantity) setQuantity(quantity + 1);
  };

  const decrementQty = () => {
    if (quantity > 1) setQuantity(quantity - 1);
  };

  return (
    <div className="shop-page-wrapper animate-fade-in">
      <div className="container">
        
        {/* Back Link */}
        <div style={{ marginBottom: '24px' }}>
          <button 
            onClick={() => navigate('/shop')} 
            style={{ background: 'none', border: 'none', color: 'var(--shop-primary)', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem' }}
          >
            <ArrowLeft size={16} /> Back to Shop
          </button>
        </div>

        {/* Product Details Layout */}
        <div className="details-grid">
          
          {/* Left Panel: Gallery */}
          <div className="gallery-container">
            <div className="main-image-box">
              <img src={product.images[activeImageIdx]} alt={product.name} />
            </div>

            <div className="thumbnail-row">
              {product.images.map((img, idx) => (
                <div 
                  key={idx}
                  className={`thumb-box ${idx === activeImageIdx ? 'active' : ''}`}
                  onClick={() => setActiveImageIdx(idx)}
                >
                  <img src={img} alt={`thumb-${idx}`} />
                </div>
              ))}
            </div>
          </div>

          {/* Right Panel: Content Info */}
          <div className="details-content">
            <div>
              <span className="product-card-category" style={{ fontSize: '0.85rem' }}>{product.category}</span>
              <h1 className="details-title">{product.name}</h1>
              
              <div className="product-card-rating" style={{ marginTop: '8px', fontSize: '0.88rem' }}>
                <div style={{ display: 'flex', gap: '2px' }}>
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      size={14} 
                      style={{ color: i < Math.floor(product.rating) ? 'var(--shop-accent)' : '#CFD8DC', fill: i < Math.floor(product.rating) ? 'var(--shop-accent)' : 'none' }}
                    />
                  ))}
                </div>
                <span>{product.rating.toFixed(1)} Rating ({product.reviews?.length || 0} customer reviews)</span>
              </div>
            </div>

            <div className="details-price-row">
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {hasDiscount && (
                  <span className="details-old-price">${product.price.toFixed(2)}</span>
                )}
                <span className="details-price">${displayPrice.toFixed(2)}</span>
              </div>

              <div style={{ marginLeft: 'auto' }}>
                {isOutOfStock ? (
                  <span className="badge badge-expert" style={{ padding: '6px 14px' }}>Out of Stock</span>
                ) : isLowStock ? (
                  <span className="badge badge-challenging" style={{ padding: '6px 14px' }}>Low Stock ({product.stockQuantity} left)</span>
                ) : (
                  <span className="badge badge-easy" style={{ padding: '6px 14px' }}>In Stock</span>
                )}
              </div>
            </div>

            <div style={{ fontSize: '0.92rem', color: 'var(--shop-text-dark)', borderBottom: '1px solid var(--shop-border)', paddingBottom: '16px', lineHeight: '1.6' }}>
              {product.description}
            </div>

            {/* Quantity Selector and Action Buttons */}
            {!isOutOfStock && (
              <div className="details-actions">
                <div className="quantity-controller">
                  <button className="quantity-btn" onClick={decrementQty}>-</button>
                  <div className="quantity-display">{quantity}</div>
                  <button className="quantity-btn" onClick={incrementQty}>+</button>
                </div>

                <button 
                  className="btn btn-primary"
                  style={{ height: '48px', padding: '0 32px', flexGrow: 1 }}
                  onClick={() => {
                    onAddToCart(product, quantity);
                    alert(`🛒 Added ${quantity} x ${product.name} to your Shopping Cart.`);
                  }}
                >
                  <ShoppingCart size={18} /> Add to Cart
                </button>

                <button 
                  className={`btn ${inWishlist ? 'btn-danger' : 'btn-secondary'}`}
                  style={{ height: '48px', width: '48px', padding: 0 }}
                  onClick={() => onToggleWishlist(product)}
                  title={inWishlist ? "Remove from Wishlist" : "Save to Wishlist"}
                >
                  <Heart size={18} fill={inWishlist ? "var(--white)" : "none"} />
                </button>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '16px', fontSize: '0.82rem', borderTop: '1px solid var(--shop-border)', paddingTop: '16px' }}>
              <div className="details-meta-item">
                <span>SKU:</span>
                <strong>{product.sku}</strong>
              </div>
              <div className="details-meta-item">
                <span>Category:</span>
                <strong style={{ color: 'var(--shop-primary)', textDecoration: 'underline', cursor: 'pointer' }} onClick={() => navigate(`/shop?category=${product.category}`)}>{product.category}</strong>
              </div>
              <div className="details-meta-item">
                <span>Shipping Policy:</span>
                <strong>Free shipping on orders over $150. Pack-out in 24 hours.</strong>
              </div>
            </div>

          </div>

        </div>

        {/* Tabbed Info Panels (Features, Specs, Reviews) */}
        <div className="shop-details-tabs">
          
          <div className="details-tab-nav">
            <button 
              className={`details-tab-btn ${activeTab === 'features' ? 'active' : ''}`}
              onClick={() => setActiveTab('features')}
            >
              Key Features
            </button>

            <button 
              className={`details-tab-btn ${activeTab === 'specs' ? 'active' : ''}`}
              onClick={() => setActiveTab('specs')}
            >
              Specifications
            </button>

            <button 
              className={`details-tab-btn ${activeTab === 'reviews' ? 'active' : ''}`}
              onClick={() => setActiveTab('reviews')}
            >
              Hiker Reviews ({product.reviews?.length || 0})
            </button>
          </div>

          <div style={{ minHeight: '160px', backgroundColor: 'var(--white)', border: '1px solid var(--shop-border)', borderRadius: 'var(--shop-radius)', padding: '24px', boxShadow: 'var(--shop-shadow)' }}>
            
            {/* Features Tab */}
            {activeTab === 'features' && (
              <div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '14px', fontFamily: 'var(--font-display)' }}>Product High-Performance Features</h3>
                <ul className="features-list">
                  {product.features?.map((f, i) => (
                    <li key={i} style={{ marginBottom: '8px', color: 'var(--shop-text-dark)' }}>🌲 {f}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Specifications Tab */}
            {activeTab === 'specs' && (
              <div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '14px', fontFamily: 'var(--font-display)' }}>Technical Specifications</h3>
                <table className="specs-table">
                  <tbody>
                    {Object.entries(product.specifications || {}).map(([key, val], idx) => (
                      <tr key={idx}>
                        <td>{key}</td>
                        <td>{val}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Reviews Tab */}
            {activeTab === 'reviews' && (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px', flexWrap: 'wrap' }}>
                  
                  {/* List of Reviews */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '450px', overflowY: 'auto', paddingRight: '8px' }}>
                    <h3 style={{ fontSize: '1.1rem', marginBottom: '8px', fontFamily: 'var(--font-display)' }}>Verified Hiker Reviews</h3>
                    {(!product.reviews || product.reviews.length === 0) ? (
                      <p style={{ fontStyle: 'italic', color: 'var(--shop-text-muted)', fontSize: '0.85rem' }}>No reviews yet. Be the first to review this gear item.</p>
                    ) : (
                      product.reviews.map((rev, i) => (
                        <div className="review-card" key={i}>
                          <div className="review-header">
                            <span className="review-author">🎒 {rev.user}</span>
                            <span className="review-date">{rev.date}</span>
                          </div>
                          
                          <div style={{ display: 'flex', gap: '2px', color: 'var(--shop-accent)', marginBottom: '8px' }}>
                            {[...Array(5)].map((_, idx) => (
                              <Star key={idx} size={10} fill={idx < rev.rating ? 'var(--shop-accent)' : 'none'} style={{ color: idx < rev.rating ? 'var(--shop-accent)' : '#CFD8DC' }} />
                            ))}
                          </div>

                          <p className="review-text">{rev.text}</p>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Add Review Form */}
                  <div className="review-form-box">
                    <h3 style={{ fontSize: '1.05rem', marginBottom: '12px', fontFamily: 'var(--font-display)' }}>Write a Gear Review</h3>
                    
                    {showReviewSuccess && (
                      <div style={{ backgroundColor: 'var(--light-green)', color: 'var(--shop-primary)', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '0.82rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Check size={16} /> Review submitted successfully! Thank you.
                      </div>
                    )}

                    <form onSubmit={handleAddReview} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <div className="form-group">
                        <label className="form-label">Hiker Nickname</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          required 
                          placeholder="e.g. TrailBlazerAlex"
                          value={reviewName}
                          onChange={(e) => setReviewName(e.target.value)}
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Rating</label>
                        <select 
                          className="form-control"
                          value={reviewRating}
                          onChange={(e) => setReviewRating(e.target.value)}
                        >
                          <option value="5">★★★★★ (5 - Excellent)</option>
                          <option value="4">★★★★☆ (4 - Very Good)</option>
                          <option value="3">★★★☆☆ (3 - Average)</option>
                          <option value="2">★★☆☆☆ (2 - Below Expectations)</option>
                          <option value="1">★☆☆☆☆ (1 - Poor Performance)</option>
                        </select>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Review Content</label>
                        <textarea 
                          rows="4" 
                          className="form-control" 
                          required
                          placeholder="Describe your field experience with this equipment..."
                          value={reviewText}
                          onChange={(e) => setReviewText(e.target.value)}
                          style={{ resize: 'vertical' }}
                        ></textarea>
                      </div>

                      <button type="submit" className="btn btn-primary" style={{ gap: '8px' }}>
                        <Send size={14} /> Submit Feedback
                      </button>
                    </form>
                  </div>

                </div>
              </div>
            )}

          </div>

        </div>

        {/* Related Equipment Section */}
        {relatedProducts.length > 0 && (
          <div style={{ marginTop: '48px', borderTop: '1px solid var(--shop-border)', paddingTop: '32px' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', fontWeight: '800', marginBottom: '20px', textAlign: 'center' }}>
              Related Equipment Suggestions
            </h2>
            
            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', justifyContent: 'center' }}>
              {relatedProducts.map(p => {
                const finalP = p.discountPrice || p.price;
                return (
                  <div 
                    className="hykr-card" 
                    key={p.id}
                    onClick={() => navigate(`/shop/product/${p.id}`)}
                    style={{ width: '220px', padding: '12px', cursor: 'pointer', textAlign: 'center', gap: '8px' }}
                  >
                    <div style={{ width: '100%', aspectRatio: '1', borderRadius: '6px', overflow: 'hidden', backgroundColor: 'var(--shop-bg-light)' }}>
                      <img src={p.images[0]} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                    <span style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: 'var(--shop-text-muted)', fontWeight: '700' }}>{p.category}</span>
                    <h4 style={{ fontSize: '0.82rem', fontWeight: '750', textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden' }}>{p.name}</h4>
                    <span style={{ fontSize: '0.9rem', fontWeight: '800', color: 'var(--shop-primary)' }}>${finalP.toFixed(2)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
